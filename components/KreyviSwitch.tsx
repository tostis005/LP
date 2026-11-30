"use client";
import type {ComponentPropsWithoutRef} from "react";
import "./kreyvi-controls.css";
type Props=Omit<ComponentPropsWithoutRef<"input">,"type"|"role"|"className">;
export function KreyviSwitch(props:Props){return <input {...props} type="checkbox" role="switch" className="kreyvi-switch"/>}
