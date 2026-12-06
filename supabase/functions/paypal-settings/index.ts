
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

function toBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes));
}

function fromBase64(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

async function getEncryptionKey() {
  const encoded = Deno.env.get("PAYPAL_ENCRYPTION_KEY");

  if (!encoded) {
    throw new Error("PAYPAL_ENCRYPTION_KEY is not configured.");
  }

  const rawKey = fromBase64(encoded.trim());

  if (rawKey.length !== 32) {
    throw new Error("Encryption key must be 32 bytes.");
  }

  return await crypto.subtle.importKey(
    "raw",
    rawKey,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptSecret(secret: string) {
  const key = await getEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(secret)
  );

  return {
    encryptedSecret: toBase64(new Uint8Array(encrypted)),
    secretIv: toBase64(iv),
  };
}

async function decryptSecret(
  encryptedSecret: string,
  secretIv: string
) {
  const key = await getEncryptionKey();

  const decrypted = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: fromBase64(secretIv),
    },
    key,
    fromBase64(encryptedSecret)
  );

  return new TextDecoder().decode(decrypted);
}

// Accept either a full URL or a hostname.
function normalizeDomain(value: string): string {
  const input = value.trim();

  if (!input) {
    throw new Error("Website domain is required.");
  }

  const url = new URL(
    input.includes("://") ? input : `https://${input}`
  );

  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash ||
    (url.pathname !== "/" && url.pathname !== "")
  ) {
    throw new Error(
      "Enter only your website domain or its root URL."
    );
  }

  const hostname = url.hostname.toLowerCase();

  if (
    !hostname.includes(".") ||
    hostname === "localhost"
  ) {
    throw new Error("Enter a valid public website domain.");
  }

  return hostname;
}

async function verifyPayPal(
  clientId: string,
  clientSecret: string,
  mode: string
) {
  const paypalBase =
    mode === "live"
      ? "https://api-m.paypal.com"
      : "https://api-m.sandbox.paypal.com";

  const response = await fetch(`${paypalBase}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await response.json();

  if (!response.ok || !data.access_token) {
    console.error("PayPal verification failed:", data);
    throw new Error("PayPal rejected these credentials.");
  }

  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse(
        { error: "Supabase server configuration is missing." },
        500
      );
    }

    const authorization = req.headers.get("Authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse({ error: "Authentication required." }, 401);
    }

    const accessToken = authorization.slice(7);

    const userClient = createClient(supabaseUrl, anonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser(accessToken);

    if (authError || !user) {
      return jsonResponse({ error: "Invalid user session." }, 401);
    }

    const { data: isAdmin, error: adminError } =
      await userClient.rpc("is_admin");

    if (adminError || isAdmin !== true) {
      return jsonResponse({ error: "Admin access required." }, 403);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const body = await req.json();
    const action = body.action;

    const { data: existing, error: readError } = await supabase
      .from("paypal_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle();

    if (readError) throw readError;

    if (action === "get") {
      return jsonResponse({
        clientId: existing?.client_id ?? "",
        domain: existing?.domain ?? "",
        mode: existing?.mode ?? "sandbox",
        enabled: existing?.enabled ?? false,
        configured: Boolean(
          existing?.client_id && existing?.encrypted_secret
        ),
      });
    }

    if (action === "save") {
      const clientId =
        typeof body.clientId === "string"
          ? body.clientId.trim()
          : "";

      const secret =
        typeof body.secret === "string"
          ? body.secret.trim()
          : "";

      const mode = body.mode;
      const enabled = body.enabled === true;

      if (!clientId) {
        return jsonResponse({ error: "Client ID is required." }, 400);
      }

      if (mode !== "sandbox" && mode !== "live") {
        return jsonResponse({ error: "Invalid PayPal mode." }, 400);
      }

      let domain: string;

      try {
        domain = normalizeDomain(
          typeof body.domain === "string" ? body.domain : ""
        );
      } catch (error) {
        return jsonResponse(
          {
            error: error instanceof Error
              ? error.message
              : "Invalid website domain.",
          },
          400
        );
      }

      let encryptedSecret = existing?.encrypted_secret;
      let secretIv = existing?.secret_iv;

      if (secret) {
        const encrypted = await encryptSecret(secret);
        encryptedSecret = encrypted.encryptedSecret;
        secretIv = encrypted.secretIv;
      }

      if (!encryptedSecret || !secretIv) {
        return jsonResponse(
          { error: "Please enter your PayPal Secret Key." },
          400
        );
      }

      if (enabled) {
        const decrypted = await decryptSecret(
          encryptedSecret,
          secretIv
        );

        await verifyPayPal(clientId, decrypted, mode);
      }

      const { error: saveError } = await supabase
        .from("paypal_settings")
        .upsert(
          {
            id: true,
            client_id: clientId,
            encrypted_secret: encryptedSecret,
            secret_iv: secretIv,
            domain,
            mode,
            enabled,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

      if (saveError) throw saveError;

      return jsonResponse({
        success: true,
        message: "PayPal settings saved successfully.",
      });
    }

    if (action === "test") {
      if (!existing?.client_id || !existing?.encrypted_secret) {
        return jsonResponse(
          { error: "Save PayPal credentials first." },
          400
        );
      }

      const secret = await decryptSecret(
        existing.encrypted_secret,
        existing.secret_iv
      );

      await verifyPayPal(
        existing.client_id,
        secret,
        existing.mode
      );

      return jsonResponse({
        success: true,
        message: "PayPal connection successful.",
      });
    }

    return jsonResponse({ error: "Invalid action." }, 400);
  } catch (error) {
    console.error("PayPal settings error:", error);

    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      },
      500
    );
  }
});
