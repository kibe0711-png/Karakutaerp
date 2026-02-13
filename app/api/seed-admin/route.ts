/**
 * TEMPORARY seed route — creates an admin user and returns the result.
 * DELETE THIS FILE after you have successfully logged in.
 *
 * Usage: Visit http://localhost:3000/api/seed-admin in your browser.
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

const ADMIN_EMAIL = "admin@karakuta.com";
const ADMIN_NAME = "Admin";
const ADMIN_PASSWORD = "KarakutaAdmin2024!";

export async function GET() {
  try {
    const existing = await prisma.user.findUnique({
      where: { email: ADMIN_EMAIL },
    });

    if (existing) {
      // If user exists, just activate them and reset password
      const hashed = await hashPassword(ADMIN_PASSWORD);
      const user = await prisma.user.update({
        where: { email: ADMIN_EMAIL },
        data: {
          password: hashed,
          role: "ADMIN",
          status: "ACTIVE",
          tokenVersion: { increment: 1 },
        },
      });
      return NextResponse.json({
        message: "Existing user updated and activated as ADMIN",
        user: { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status },
      });
    }

    // Create new admin user
    const hashed = await hashPassword(ADMIN_PASSWORD);
    const user = await prisma.user.create({
      data: {
        email: ADMIN_EMAIL,
        name: ADMIN_NAME,
        password: hashed,
        role: "ADMIN",
        status: "ACTIVE",
      },
    });

    return NextResponse.json({
      message: "Admin user created successfully",
      user: { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status },
    });
  } catch (error) {
    console.error("Seed admin error:", error);
    return NextResponse.json(
      { error: "Failed to seed admin user", details: String(error) },
      { status: 500 }
    );
  }
}
