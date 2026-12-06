
// deno-lint-ignore-file

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

// Base64 to ArrayBuffer (TypeScript-compatible)
function decodeBase64(value: string): ArrayBuffer {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes.buffer;
}

// Decrypt PayPal secret using AES-GCM
async function decryptSecret(
  encryptedSecret: string,
  ivBase64: string,
): Promise<string> {
  const encryptionKey = Deno.env.get("PAYPAL_ENCRYPTION_KEY");

  if (!encryptionKey) {
    throw new Error("PayPal encryption key is missing.");
  }

  const keyBytes = decodeBase64(encryptionKey.trim());

  if (keyBytes.byteLength !== 32) {
    throw new Error("Invalid PayPal encryption key length.");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    ["decrypt"],
  );

  const iv = decodeBase64(ivBase64);
  const encryptedBytes = decodeBase64(encryptedSecret);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv,
    },
    key,
    encryptedBytes,
  );

  return new TextDecoder().decode(decrypted);
}

// Load encrypted PayPal settings
async function getPayPalSettings(supabase: any) {
  const { data, error } = await supabase
    .from("paypal_settings")
    .select("client_id, encrypted_secret, secret_iv, mode, enabled")
    .eq("id", true)
    .maybeSingle();

  if (error) {
    console.error("PayPal settings lookup error:", error);
    throw new Error("Unable to load PayPal settings.");
  }

  if (!data || !data.enabled) {
    throw new Error("PayPal is currently disabled by the administrator.");
  }

  if (
    !data.client_id ||
    !data.encrypted_secret ||
    !data.secret_iv
  ) {
    throw new Error("PayPal credentials are not configured.");
  }

  if (data.mode !== "sandbox" && data.mode !== "live") {
    throw new Error("Invalid PayPal mode.");
  }

  const secret = await decryptSecret(
    data.encrypted_secret,
    data.secret_iv,
  );

  return {
    clientId: data.client_id,
    clientSecret: secret,
    mode: data.mode,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: "Supabase server configuration is missing." },
        500,
      );
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
    );

    // Get credentials from encrypted admin settings.
    let paypalSettings;

    try {
      paypalSettings = await getPayPalSettings(supabase);
    } catch (error) {
      console.error("PayPal configuration error:", error);

      return jsonResponse(
        {
          error: error instanceof Error
            ? error.message
            : "PayPal is not configured.",
        },
        503,
      );
    }

    const { clientId, clientSecret, mode } = paypalSettings;

    const body = await req.json();

    const {
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      country,
      items,
    } = body;

    // Validate checkout fields.
    const requiredFields = [
      name,
      email,
      phone,
      address,
      city,
      state,
      postalCode,
      country,
    ];

    if (
      requiredFields.some(
        (value) => typeof value !== "string" || !value.trim(),
      )
    ) {
      return jsonResponse(
        { error: "Please complete all checkout fields." },
        400,
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return jsonResponse(
        { error: "Invalid email address." },
        400,
      );
    }

    // Validate cart.
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return jsonResponse(
        { error: "Your cart is empty or invalid." },
        400,
      );
    }

    const productIds = items.map(
      (item) => item.product_id,
    );

    if (
      productIds.some((id) => typeof id !== "string") ||
      new Set(productIds).size !== productIds.length
    ) {
      return jsonResponse(
        { error: "Invalid cart products." },
        400,
      );
    }

    for (const item of items) {
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return jsonResponse(
          { error: "Invalid product quantity." },
          400,
        );
      }
    }

    // Get actual product prices and stock.
    const { data: products, error: productError } = await supabase
      .from("products")
      .select("id, name, price, sale_price, stock, is_active")
      .in("id", productIds);

    if (productError) {
      console.error("Product lookup error:", productError);
      throw productError;
    }

    if (!products || products.length !== items.length) {
      return jsonResponse(
        { error: "One or more products are unavailable." },
        400,
      );
    }

    const orderItems = [];
    let total = 0;

    for (const item of items) {
      const product = products.find(
        (p) => p.id === item.product_id,
      );

      const quantity = Number(item.quantity);

      if (!product || !product.is_active) {
        return jsonResponse(
          { error: "A product is no longer available." },
          400,
        );
      }

      if (product.stock < quantity) {
        return jsonResponse(
          { error: `Insufficient stock for ${product.name}.` },
          400,
        );
      }

      const regularPrice = Number(product.price);
      const salePrice = Number(product.sale_price);

      const unitPrice =
        Number.isFinite(salePrice) &&
        salePrice > 0 &&
        salePrice < regularPrice
          ? salePrice
          : regularPrice;

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        return jsonResponse(
          { error: `Invalid price for ${product.name}.` },
          400,
        );
      }

      const lineTotal = Number(
        (unitPrice * quantity).toFixed(2),
      );

      total += lineTotal;

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        quantity,
        unit_price: unitPrice,
        line_total: lineTotal,
      });
    }

    total = Number(total.toFixed(2));

    if (!Number.isFinite(total) || total <= 0) {
      return jsonResponse(
        { error: "Invalid payment total." },
        400,
      );
    }

    const paypalBase =
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

    // Authenticate with PayPal.
    const credentials = btoa(
      `${clientId}:${clientSecret}`,
    );

    const tokenResponse = await fetch(
      `${paypalBase}/v1/oauth2/token`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      },
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error(
        "PayPal authentication error:",
        tokenData,
      );

      return jsonResponse(
        { error: "PayPal authentication failed. Check your admin credentials." },
        502,
      );
    }

    // Create PayPal order.
    const paypalResponse = await fetch(
      `${paypalBase}/v2/checkout/orders`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json",
          "PayPal-Request-Id": crypto.randomUUID(),
        },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [
            {
              amount: {
                currency_code: "USD",
                value: total.toFixed(2),
              },
            },
          ],
          payment_source: {
            card: {
              attributes: {
                verification: {
                  method: "SCA_WHEN_REQUIRED",
                },
              },
            },
          },
        }),
      },
    );

    const paypalData = await paypalResponse.json();

    if (!paypalResponse.ok || !paypalData.id) {
      console.error(
        "PayPal order creation error:",
        paypalData,
      );

      return jsonResponse(
        { error: "Unable to create PayPal payment." },
        502,
      );
    }

    // Save pending payment.
    const customerDetails = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: country.trim(),
    };

    const { error: saveError } = await supabase
      .from("paypal_pending_orders")
      .insert({
        paypal_order_id: paypalData.id,
        customer_details: customerDetails,
        cart_items: orderItems,
        amount: total,
        currency: "USD",
        status: "CREATED",
      });

    if (saveError) {
      console.error(
        "Pending payment save error:",
        saveError,
      );

      return jsonResponse(
        { error: "Unable to save pending payment." },
        500,
      );
    }

    return jsonResponse({
      id: paypalData.id,
      amount: total.toFixed(2),
      currency: "USD",
    });
  } catch (error) {
    console.error(
      "Create order function error:",
      error,
    );

    return jsonResponse(
      { error: "Something went wrong while creating payment." },
      500,
    );
  }
});
