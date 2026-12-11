"use client";
import {useParams} from "next/navigation";
import {PublicJoinCard} from "@/components/PublicJoinCard";
export default function JoinPage(){const {slug}=useParams<{slug:string}>();return <PublicJoinCard slug={slug}/>;}
