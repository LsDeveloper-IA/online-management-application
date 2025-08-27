"use client";

import React from "react";
import "@/components/ui/loader.css"; // certifique-se que o caminho esteja correto

export default function LoadingSpinner() {
  return (
  <div className="dot-spinner">
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
      <div className="dot-spinner__dot"></div>
  </div>
  );
}