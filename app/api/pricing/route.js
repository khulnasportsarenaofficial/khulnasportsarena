// app/api/pricing/route.js

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Pricing from "@/models/ArenaPricing";
import { DEFAULT_ARENA_PRICING } from "@/lib/pricing";

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const arenaName = searchParams.get("arena");

    if (arenaName) {
      let pricing = await Pricing.findOne({ arenaName });
      if (!pricing) {
        // Fallback for Arena suffix or variations
        const baseName = arenaName.replace(/\s*arena$/i, "").trim();
        const cleanedName = baseName.replace(/&/g, "").replace(/\s+/g, ".*");
        pricing = await Pricing.findOne({
          arenaName: { $regex: new RegExp(cleanedName, "i") }
        });
      }

      if (!pricing) {
        // Fallback to latest configured pricing
        pricing = await Pricing.findOne().sort({ updatedAt: -1 });
      }

      if (!pricing) {
        // Return official Khulna Sports Arena default slot chart if not found
        return NextResponse.json({
          ...DEFAULT_ARENA_PRICING,
          arenaName,
        });
      }
      return NextResponse.json(pricing);
    }

    const allPricing = await Pricing.find();
    return NextResponse.json(allPricing);
  } catch (error) {
    console.error("PRICING GET ERROR:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}