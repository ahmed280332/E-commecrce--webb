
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

// Convert Base64 to ArrayBuffer.
function decodeBase64(value: string): ArrayBuffer {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes.buffer;
}

// Decrypt PayPal Secret Key.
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

// Load PayPal settings and website domain from database.
async function getPayPalSettings(supabase: any) {
  const { data, error } = await supabase
    .from("paypal_settings")
    .select(
      "client_id, encrypted_secret, secret_iv, mode, enabled, domain",
    )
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

  if (!data.domain?.trim()) {
    throw new Error(
      "Website domain is not configured in PayPal Settings.",
    );
  }

  const clientSecret = await decryptSecret(
    data.encrypted_secret,
    data.secret_iv,
  );

  return {
    clientId: data.client_id,
    clientSecret,
    mode: data.mode,
    domain: data.domain.trim(),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Method not allowed" },
      405,
    );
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

    const {
      clientId,
      clientSecret,
      mode,
      domain,
    } = paypalSettings;

    const paypalBase =
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com";

    // Authenticate with PayPal using server-side credentials.
    const credentials = btoa(
      `${clientId}:${clientSecret}`,
    );

    const formData = new URLSearchParams();

    formData.append("grant_type", "client_credentials");
    formData.append("response_type", "client_token");
    formData.append("domains[]", domain);

    const response = await fetch(
      `${paypalBase}/v1/oauth2/token`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept-Language": "en_US",
        },
        body: formData.toString(),
      },
    );

    const data = await response.json();

    if (!response.ok || !data.access_token) {
      console.error("PayPal client token error:", data);

      return jsonResponse(
        {
          error: "Unable to generate PayPal client token.",
        },
        502,
      );
    }

    // Return client token and mode to Checkout.
    return jsonResponse({
      clientToken: data.access_token,
      expiresIn: data.expires_in,
      mode,
    });
  } catch (error) {
    console.error("Client token function error:", error);

    return jsonResponse(
      { error: "Something went wrong." },
      500,
    );
  }
});
