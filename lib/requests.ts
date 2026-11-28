import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import type { CustomRequest, RequestConfig, Status } from "@/lib/types";

type RequestRow = Omit<CustomRequest, "config"> & { config: RequestConfig };

const SELECT_REQUEST = `
  select r.id, r.product_id, p.name as product_name, r.customer_name,
         r.phone, r.note, r.config, r.status, r.created_at
  from requests r
  join products p on p.id = r.product_id
`;

export function newRequestId(): string {
  return randomBytes(8).toString("hex");
}

export async function insertRequest(input: {
  id: string;
  productId: number;
  customerName: string;
  phone: string;
  note: string;
  config: RequestConfig;
}): Promise<void> {
  const sql = db();
  await sql`
    insert into requests (id, product_id, customer_name, phone, note, config)
    values (${input.id}, ${input.productId}, ${input.customerName}, ${input.phone},
            ${input.note}, ${JSON.stringify(input.config)})
  `;
}

export async function getRequest(id: string): Promise<CustomRequest | null> {
  const sql = db();
  const rows = (await sql.query(`${SELECT_REQUEST} where r.id = $1 limit 1`, [id])) as RequestRow[];
  return rows[0] ?? null;
}

export async function listRequests(): Promise<CustomRequest[]> {
  const sql = db();
  const rows = (await sql.query(`${SELECT_REQUEST} order by r.created_at desc limit 300`)) as RequestRow[];
  return rows;
}

export async function setRequestStatus(id: string, status: Status): Promise<void> {
  const sql = db();
  await sql`update requests set status = ${status}, updated_at = now() where id = ${id}`;
}
