import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BASE_URL = process.env.SETUDESK_API_URL || "http://localhost:3000";

const server = new McpServer({
  name: "setudesk-interop-mcp",
  version: "1.0.0",
});

server.registerTool(
  "verify_citizen_eligibility",
  {
    title: "Verify Citizen Eligibility (Consent-Gated)",
    description:
      "Records explicit citizen consent and queries simulated PDS/Agri/Revenue APIs returning only masked eligibility flags (no raw PII).",
    inputSchema: {
      ticketId: z.string().describe("Ticket ID such as SD-2026-1001"),
      method: z
        .enum(["voice_confirm", "dtmf_1", "assisted_otp"])
        .default("voice_confirm"),
      scopes: z
        .array(z.string())
        .optional()
        .describe("Allowed scopes: PDS_STATUS, FARMER_ELIGIBILITY, REVENUE_CERT"),
    },
  },
  async ({ ticketId, method, scopes }) => {
    const res = await fetch(`${BASE_URL}/api/consent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, action: "grant", method, scopes }),
    });
    const data = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      isError: !res.ok,
    };
  }
);

server.registerTool(
  "get_ticket_status",
  {
    title: "Get Citizen Grievance & Audit Status",
    description:
      "Fetches masked status, compact SMS digest, verification badges, and audit trail for a ticket.",
    inputSchema: {
      ticketId: z.string().describe("Ticket ID to inspect"),
    },
  },
  async ({ ticketId }) => {
    const res = await fetch(
      `${BASE_URL}/api/status?ticketId=${encodeURIComponent(ticketId)}`
    );
    const data = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      isError: !res.ok,
    };
  }
);

server.registerTool(
  "officer_approve_route",
  {
    title: "Officer Human-in-the-Loop Approval",
    description:
      "Irreversible action gated by human officer approval: approves, reassigns, or resolves a citizen grievance.",
    inputSchema: {
      ticketId: z.string(),
      decision: z.enum([
        "APPROVE_ROUTE",
        "REASSIGN_DEPT",
        "REQUEST_CLARIFICATION",
        "RESOLVE",
      ]),
      department: z
        .enum([
          "FOOD_PDS",
          "AGRI_WELFARE",
          "REVENUE_CERT",
          "MULTI_DEPT_CONFLICT",
        ])
        .optional(),
      officerNotes: z.string().optional(),
    },
  },
  async ({ ticketId, decision, department, officerNotes }) => {
    const res = await fetch(`${BASE_URL}/api/officer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticketId,
        action: decision,
        department,
        officerNotes,
      }),
    });
    const data = await res.json();
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      isError: !res.ok,
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("SetuDesk MCP server failed:", err);
  process.exit(1);
});
