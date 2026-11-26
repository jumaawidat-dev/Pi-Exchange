import { useState } from "react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, CheckCircle2, Sparkles } from "lucide-react";

const SERVICES_CATALOG = [
  {
    id: "srv-1",
    title: "UI/UX App Design for Pi Ecosystem",
    category: "Design",
    seller: "@creative_pioneer",
    price: 15.0,
    description: "Complete mobile-first interface design tailored for Pi Browser apps.",
  },
  {
    id: "srv-2",
    title: "Smart Contract & Pi SDK Integration",
    category: "Development",
    sel…
