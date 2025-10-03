import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url } = req.query; // the actual image url

  if (!url) {
    return res.status(400).send("Missing url");
  }

  const cookies = req.headers.cookie || "";
  const tokenMatch = cookies
    .split(";")
    .find((c) => c.trim().startsWith("authToken="));

  const token = tokenMatch ? tokenMatch.split("=")[1] : null;

  if (!token) {
    return res.status(401).send("No auth token found in cookies");
  }

  // Fetch the actual image with the token
  const response = await fetch(url as string, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    return res.status(response.status).send("Error fetching image");
  }

  // Stream or buffer response
  const buffer = await response.arrayBuffer();

  res.setHeader("Content-Type", response.headers.get("content-type") || "image/png");
  res.send(Buffer.from(buffer));
}
