import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest) {
    const response = NextResponse.json({ msg: "Logged out successfully" });
    response.cookies.set("token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: '/',
        maxAge: 0, // Expire immediately
    });
    return response;
}