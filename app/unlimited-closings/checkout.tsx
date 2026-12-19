"use client";

import { useState } from "react";
import { PAY } from "./copy";

export function PreviewCheckoutButton() {
  const [clicked, setClicked] = useState(false);

  return (
    <div>
      <button
        className="btn jp-preview-btn"
        type="button"
        onClick={() => setClicked(true)}
      >
        {clicked ? PAY.previewClicked : PAY.previewCta}
      </button>
      <p className="jp-draft" role="status">
        {clicked ? PAY.previewConfirm : PAY.previewNote}
      </p>
    </div>
  );
}
