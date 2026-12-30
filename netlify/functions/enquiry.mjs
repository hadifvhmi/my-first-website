// ========================================
// EQUIVOCAL MALAYSIA
// BACKEND ENQUIRY PROCESSING
// ========================================
// RATE LIMITING CONFIGURATION

export const config = {
    path: "/api/enquiry",
    rateLimit: {
        action: "rate_limit",
        windowLimit: 5,
        windowSize: 60,
        aggregateBy: ["ip", "domain"]
    }
};

const localTurnstileHostnames = [
    "localhost",
    "127.0.0.1",
    "[::1]"
];
const officialCloudflareTestingSecret =
    "1x0000000000000000000000000000000AA";

function isExplicitLocalServer() {
    return process.env.NETLIFY_DEV === "true" ||
        process.env.CONTEXT === "dev";
}

function getTurnstileAllowedHostnames() {
    const configuredHostnames =
        process.env.TURNSTILE_ALLOWED_HOSTNAMES?.trim();
    const isLocalServer = isExplicitLocalServer();

    if (configuredHostnames) {
        const hostnames = configuredHostnames
            .split(",")
            .map((hostname) => hostname.trim())
            .filter(Boolean);

        if (isLocalServer) {
            return [
                ...hostnames,
                ...localTurnstileHostnames
            ];
        }

        return hostnames.length ? hostnames : null;
    }

    return isLocalServer ? localTurnstileHostnames : null;
}

function isOfficialLocalTestingSecret(turnstileSecret) {
    return isExplicitLocalServer() &&
        turnstileSecret === officialCloudflareTestingSecret;
}

export default async (request) => {
    // 1. STANDARD RESPONSE FUNCTION

    const respond = (statusCode, success, message) => {
    return new Response(
        JSON.stringify({
            success,
            message
        }),
        {
            status: statusCode,
            headers: {
                "Content-Type": "application/json",
                ...(statusCode === 405 ? { Allow: "POST" } : {})
            }
        }
    );
};
    // 2. ACCEPT POST REQUESTS ONLY

if (request.method !== "POST") {
            return respond(405, false, "Method not allowed.");
    }

    // 3. READ INCOMING DATA

let enquiry;

try {
    enquiry = await request.json();
} catch {
    return respond(400, false, "Invalid JSON data.");
}

    if (enquiry === null ||
        typeof enquiry !== "object" ||
        Array.isArray(enquiry)) {

        return respond(
            400,
            false,
            "Request body must be a JSON object."
        );
    }

    // 4. CHECK REQUIRED FIELDS

    const fields = [
        "name",
        "company",
        "phone",
        "email",
        "industry",
        "message"
    ];

    for (const field of fields) {

        if (typeof enquiry[field] !== "string"
            || !enquiry[field].trim()) {

            return respond(
                400,
                false,
                "Please complete all required fields."
            );
        }

        enquiry[field] = enquiry[field].trim();
    }

    // 5. EXTRACT CUSTOMER INFORMATION

    const {
        name,
        company,
        phone,
        email,
        industry,
        message
    } = enquiry;

    // 6. BACKEND VALIDATION

    if (name.length < 2 || name.length > 100) {
        return respond(400, false, "Invalid customer name.");
    }

    if (company.length < 2 || company.length > 150) {
        return respond(400, false, "Invalid company name.");
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email.length > 254 || !emailPattern.test(email)) {
        return respond(400, false, "Invalid email address.");
    }

    const cleanPhone = phone.replace(/[\s-]/g, "");

    const phonePattern = /^(?:\+?60|0)1\d{8,9}$/;

    if (!phonePattern.test(cleanPhone)) {
        return respond(400, false, "Invalid mobile number.");
    }

    const industries = [
        "contractor",
        "supplier",
        "other"
    ];

    if (!industries.includes(industry)) {
        return respond(400, false, "Invalid industry.");
    }

    if (message.length < 10 || message.length > 2000) {

        return respond(
            400,
            false,
            "Message must contain 10 to 2000 characters."
        );
    }

    // 7. RETRIEVE SUPABASE CREDENTIALS

    const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, "");
    const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();

    if (!supabaseUrl || !supabaseKey) {

        console.error("Missing Supabase configuration.");

        return respond(
            500,
            false,
            "Database configuration error."
        );
    }
// 7.1 CLOUDFLARE TURNSTILE VERIFICATION

const turnstileToken = enquiry.turnstileToken;
const turnstileSecret =
    process.env.TURNSTILE_SECRET_KEY?.trim();

// Check server configuration
if (!turnstileSecret) {
    console.error("Turnstile configuration missing.");

    return respond(
        500,
        false,
        "Verification service unavailable."
    );
}

// Check verification token
if (
    typeof turnstileToken !== "string" ||
    !turnstileToken.trim() ||
    turnstileToken.length > 2048
) {
    return respond(
        400,
        false,
        "Please complete the human verification."
    );
}

// Verify token with Cloudflare
try {
    const verificationResponse = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                secret: turnstileSecret,
                response: turnstileToken
            }),
            signal: AbortSignal.timeout(10000)
        }
    );

    if (!verificationResponse.ok) {
        throw new Error("Verification service error.");
    }

    const verificationResult =
        await verificationResponse.json();

    if (verificationResult.success !== true) {
        console.warn("Turnstile verification failed.");

        return respond(
            403,
            false,
            "Human verification failed. Please try again."
        );
    }

    const allowedTurnstileHostnames =
        getTurnstileAllowedHostnames();

    if (!allowedTurnstileHostnames) {
        console.error("Turnstile hostname configuration missing.");

        return respond(
            500,
            false,
            "Verification service unavailable."
        );
    }

    const verificationHostname =
        verificationResult.hostname;
    const isExampleHostname =
        verificationHostname === "example.com";
    const allowExampleHostname =
        isOfficialLocalTestingSecret(turnstileSecret) &&
        isExampleHostname;

    if (
        typeof verificationHostname !== "string" ||
        (isExampleHostname && !allowExampleHostname) ||
        (
            !allowedTurnstileHostnames.includes(verificationHostname) &&
            !allowExampleHostname
        )
    ) {
        console.warn("Turnstile hostname validation failed.");

        return respond(
            403,
            false,
            "Human verification failed. Please try again."
        );
    }

    console.log("Turnstile verification successful.");

} catch (error) {
    console.error("Turnstile service unavailable.");

    return respond(
        503,
        false,
        "Verification temporarily unavailable. Please try again."
    );
}
    // 8. PREPARE DATABASE RECORD

    const enquiryRecord = {
        name,
        company,
        phone: cleanPhone,
        email,
        industry,
        message
    };

    // 9. INSERT DATA INTO SUPABASE

    try {

        const databaseResponse = await fetch(
            `${supabaseUrl}/rest/v1/enquiries`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "apikey": supabaseKey,
                    "Prefer": "return=minimal"
                },

                body: JSON.stringify(enquiryRecord),
                signal: AbortSignal.timeout(10000)
            }
        );

        // 10. HANDLE DATABASE ERRORS

        if (!databaseResponse.ok) {

            console.error(
                "Database insert failed:",
                `HTTP_${databaseResponse.status}`
            );

            return respond(
                500,
                false,
                "Unable to save your enquiry."
            );
        }

        // 11. CONFIRM SUCCESSFUL STORAGE

        console.log("Enquiry saved to Supabase.");
        // ========================================
// 12. EMAIL NOTIFICATION — RESEND
// ========================================

const resendKey = process.env.RESEND_API_KEY?.trim();
const notificationEmail = process.env.NOTIFICATION_EMAIL?.trim();

if (resendKey && notificationEmail) {

    try {

        const emailResponse = await fetch(
            "https://api.resend.com/emails",
            {
                method: "POST",

                headers: {
                    "Authorization": `Bearer ${resendKey}`,
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    from: "EQUIVOCAL <onboarding@resend.dev>",

                    to: [notificationEmail],

                    subject: "EQUIVOCAL | New Business Enquiry",

                    text: `
EQUIVOCAL MALAYSIA

NEW BUSINESS ENQUIRY

Customer Name: ${name}
Company: ${company}
WhatsApp: ${cleanPhone}
Email: ${email}
Industry: ${industry}

BUSINESS REQUIREMENTS

${message}

----------------------------------------

This enquiry has been saved to Supabase.

EQUIVOCAL
Never by chance. Always by design.
                    `
                }),

                signal: AbortSignal.timeout(5000)
            }
        );

        if (emailResponse.ok) {

            console.log(
                "Email notification accepted by Resend."
            );

        } else {

            console.error(
                "Email notification failed:",
                `HTTP_${emailResponse.status}`
            );

        }

    } catch (error) {

        console.error(
            "Email notification connection failed."
        );

    }

} else {

    console.error(
        "Missing Resend configuration."
    );

}

        return respond(
            200,
            true,
            "Thank you! Your enquiry has been submitted successfully."
        );

    } catch (error) {

        console.error("Database connection failed.");

        return respond(
            500,
            false,
            "Unable to confirm enquiry storage."
        );
    }

};