export const handler = async (event) => {

    // Accept POST requests only
    if (event.httpMethod !== "POST") {
        return {
            statusCode: 405,
            headers: {
                "Content-Type": "application/json",
                "Allow": "POST"
            },
            body: JSON.stringify({
                success: false,
                message: "Method not allowed."
            })
        };
    }

    try {

        // Read incoming enquiry data
        const enquiry = JSON.parse(event.body);

        // Check data structure
        if (!enquiry || typeof enquiry !== "object"
            || Array.isArray(enquiry)) {

            return {
                statusCode: 400,
                body: JSON.stringify({
                    success: false,
                    message: "Invalid enquiry data."
                })
            };
        }

        // Confirm receipt
        console.log("Enquiry received successfully.");

        return {
            statusCode: 200,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                success: true,
                message: "Enquiry received by the backend."
            })
        };

    } catch (error) {

        return {
            statusCode: 400,
            body: JSON.stringify({
                success: false,
                message: "Invalid JSON data."
            })
        };
    }
};
