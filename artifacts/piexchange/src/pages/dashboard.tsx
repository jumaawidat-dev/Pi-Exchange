import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Briefcase, Code, Palette, ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

const FEATURED_LISTINGS = [
  {
    id: 1,
    title: "UI/UX App Design for Pi Ecosystem",
    category: "Design & Creative",
    provider: "@creative_pioneer",
    pricePi: "15.00",
    delivery: "3 Days",
    icon: Palette,
  },
  {
    id: 2,
    title: "Smart Contract & Pi SDK Integration",
    category: "Development",
    provider: "@pi_builder",
    pricePi: "45.00",
    delivery: "5 Days",
