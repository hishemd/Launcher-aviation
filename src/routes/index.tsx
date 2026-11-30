import { createFileRoute } from "@tanstack/react-router";
import { Deck } from "@/components/cockpit/deck";

export const Route = createFileRoute("/")({ component: Deck });
