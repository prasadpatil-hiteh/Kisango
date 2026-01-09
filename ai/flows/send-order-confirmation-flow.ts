"use server"
/**
 * @fileOverview A flow to handle sending an order confirmation via an SMS/WhatsApp gateway.
 *
 * - sendOrderConfirmation - A function that handles sending the confirmation.
 * - SendOrderConfirmationInput - The input type for the flow.
 * - SendOrderConfirmationOutput - The return type for the flow.
 */

import { ai } from "@/ai/genkit"
import { z } from "genkit"

export const SendOrderConfirmationInputSchema = z.object({
  orderId: z.string().describe("The ID of the order."),
  phoneNumber: z.string().describe("The customer's phone number to send the SMS to."),
  total: z.number().describe("The total amount of the order."),
})
export type SendOrderConfirmationInput = z.infer<typeof SendOrderConfirmationInputSchema>

export const SendOrderConfirmationOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
})
export type SendOrderConfirmationOutput = z.infer<typeof SendOrderConfirmationOutputSchema>

// This is the exported function that the client will call.
export async function sendOrderConfirmation(input: SendOrderConfirmationInput): Promise<SendOrderConfirmationOutput> {
  return sendOrderConfirmationFlow(input)
}

const sendOrderConfirmationFlow = ai.defineFlow(
  {
    name: "sendOrderConfirmationFlow",
    inputSchema: SendOrderConfirmationInputSchema,
    outputSchema: SendOrderConfirmationOutputSchema,
  },
  async ({ orderId, phoneNumber, total }) => {
    console.log(`--- ORDER CONFIRMATION ---`)
    console.log(`Order ID: ${orderId}`)
    console.log(`Phone: ${phoneNumber}`)
    console.log(`Total: ₹${total.toFixed(2)}`)
    console.log(`Status: Confirmed`)
    console.log(`--------------------`)

    return {
      success: true,
      message: `Order confirmation simulated for ${phoneNumber}. Order ID: ${orderId}`,
    }
  },
)
