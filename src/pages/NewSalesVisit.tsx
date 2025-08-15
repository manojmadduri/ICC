import React from "react";
import { NewSalesVisitForm } from "@/components/sales/NewSalesVisitForm";

export const NewSalesVisit = () => {
  // Add defensive check before rendering the form
  if (!React || typeof React.useState !== 'function') {
    console.error('React is not properly loaded');
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        Error: React is not properly loaded. Please refresh the page.
      </div>
    );
  }

  return <NewSalesVisitForm />;
};