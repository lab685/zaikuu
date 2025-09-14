import { Redirect } from "expo-router";
import React from "react";

export default function VendorIndex() {
  return <Redirect href="/(vendor-tabs)/dashboard" />;
}
