"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Link from "next/link";

interface EventCarouselProps {
  events: Event[] | undefined;
}

export const EventCarousel = { events };
