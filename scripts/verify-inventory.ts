import { prisma } from '../src/config/prisma';
import { UserRole } from '../src/generated/client';

const BASE_URL = 'http://localhost:3000/api';

async function main() {
    console.log("--- Starting Inventory & Validator Verification ---");

    const adminEmail = "admin_verify_inventory@test.com";
    const password = "password123";

    const request = async (url: string, method: string, body?: any, token?: string) => {
        const headers: any = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const response = await fetch(url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });

        const data = await response.json();
        return { status: response.status, data };
    };

    try {
        console.log("1. Authenticating Admin User...");
        let token = "";
        try {
            const loginRes = await request(`${BASE_URL}/auth/login`, 'POST', { email: adminEmail, password });
            if (loginRes.status === 200) {
                token = loginRes.data.token;
            } else {
                throw new Error("Login failed");
            }
        } catch (e) {
            await request(`${BASE_URL}/auth/register`, 'POST', {
                email: adminEmail, password, first_name: "Admin", last_name: "Test", phone_number: "1234567890"
            });
            const loginRes = await request(`${BASE_URL}/auth/login`, 'POST', { email: adminEmail, password });
            token = loginRes.data.token;
        }

        await prisma.user.update({ where: { email: adminEmail }, data: { role: UserRole.ADMIN } });

        console.log("2. Testing Validators (Negative Cases)...");
        const invalidCreate = await request(`${BASE_URL}/inventory`, 'POST', { name: "Bad Item", quantity: -5, price: 10 }, token);
        if (invalidCreate.status === 400) console.log("✔ Validation caught negative quantity.");
        else console.error("✖ Validation failed to catch negative quantity.");

        const missingFields = await request(`${BASE_URL}/inventory`, 'POST', { name: "Bad Item" }, token);
        if (missingFields.status === 400) console.log("✔ Validation caught missing fields.");
        else console.error("✖ Validation failed to catch missing fields.");

        console.log("3. Creating Valid Inventory Item...");
        const invName = "Valid Filter " + Date.now();
        const inventoryRes = await request(`${BASE_URL}/inventory`, 'POST', { name: invName, quantity: 50, price: 12.99 }, token);
        if (inventoryRes.status === 201) {
            console.log(`✔ Inventory Created: ${inventoryRes.data.inventory.id}`);
        } else {
            console.error("✖ Failed to create inventory:", inventoryRes.data);
            process.exit(1);
        }
        const inventoryId = inventoryRes.data.inventory.id;

        console.log("4. Joining Inventory to Service...");
        const serviceName = "Test Service " + Date.now();
        await prisma.service.create({
            data: { name: serviceName, description: "Test", price: 50, duration: 30, type: "OIL_CHANGE", image: "default.png" }
        });

        const joinRes = await request(`${BASE_URL}/inventory/join-service`, 'POST', {
            inventoryId: inventoryId, serviceName: serviceName, quantity: 2
        }, token);

        if (joinRes.status === 200) {
            console.log("✔ Joined inventory to service.");
        } else {
            console.error("✖ Failed to join inventory:", joinRes.data);
            process.exit(1);
        }

        const serviceInventory = await prisma.serviceInventory.findUnique({
            where: { service_name_inventory_id: { service_name: serviceName, inventory_id: inventoryId } }
        });

        if (serviceInventory && serviceInventory.quantity === 2) {
            console.log("SUCCESS: All verification steps passed.");
        } else {
            console.error("FAILURE: Database verification failed.");
            process.exit(1);
        }

    } catch (error: any) {
        console.error("Verification Error:", error.message);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}
main();
