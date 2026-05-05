import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { Request, Response, Router } from "express";
import dontenv from "dotenv";

dontenv.config();

const router = Router();
const baseUrl = process.env.SUPABASE_BASEURL;
const supabase = createClient(baseUrl, process.env.SUPABASE_ANONKEY);

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  const { name, email, password, role = "passenger", phone } = req.body;

  console.log(baseUrl);
  console.log(process.env.SUPABASE_ANONKEY);

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ error: "name, email, and password are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const insertColumn = {
      name: "name",
      password_hash: hashedPassword,
      email: email,
      role: role,
      phone: phone,
    };
    const { data, error } = await supabase.from("users").insert([insertColumn]);

    if (error) {
      return res.status(400).json({ error: error });
    } else {
      return res.status(200).json({ data: data });
    }
  } catch (err: any) {
    if (err.code === "23505")
      return res.status(409).json({ error: "Email already registered" });
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  console.log(req.body);
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(500).json({ error: "Email and password is required." });

  const { data, error } = await supabase
    .from("users")
    .select("email, password_hash");

  if (error) return res.status(404).json({ error: error });

  const findMatchedData = data.find((entry) => entry.email === email);

  const isPasswordMatched = await bcrypt.compare(
    password,
    findMatchedData.password_hash,
  );

  if (isPasswordMatched) {
    return res.status(200).json({ message: "Successfuly loggedin! " });
  } else {
    return res.status(404).json({ error: "User not found." });
  }
});

export default router;
