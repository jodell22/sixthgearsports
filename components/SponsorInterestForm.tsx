"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import {
  EMPTY_SPONSOR_INTEREST,
  SPONSOR_INQUIRY_EMAIL,
  SPONSOR_LEVELS,
  sponsorInterestMailto,
  validateSponsorInterest,
  type SponsorInterest,
  type SponsorInterestErrors,
  type SponsorLevel,
} from "@/lib/sponsor-interest";

const FIELDS: { name: keyof SponsorInterest; required?: boolean }[] = [
  { name: "business", required: true },
  { name: "contact", required: true },
  { name: "email", required: true },
  { name: "phone" },
  { name: "school" },
  { name: "level" },
  { name: "note" },
];

export function SponsorInterestForm() {
  const formId = useId();
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const thanksHeadingRef = useRef<HTMLHeadingElement>(null);
  const [fields, setFields] = useState<SponsorInterest>(EMPTY_SPONSOR_INTEREST);
  const [errors, setErrors] = useState<SponsorInterestErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (Object.keys(errors).length === 0) {
      return;
    }
    const summary = document.getElementById(`${formId}-errors`);
    summary?.focus({ preventScroll: true });
    summary?.scrollIntoView({ block: "start", inline: "nearest" });
  }, [errors, formId]);

  useEffect(() => {
    if (!submitted) {
      return;
    }
    thanksHeadingRef.current?.focus({ preventScroll: true });
    thanksHeadingRef.current?.scrollIntoView({ block: "start", inline: "nearest" });
  }, [submitted]);

  function update<K extends keyof SponsorInterest>(name: K, value: SponsorInterest[K]) {
    setFields((current) => ({ ...current, [name]: value }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateSponsorInterest(fields);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitted(true);
    window.location.assign(sponsorInterestMailto(fields));
  }

  if (submitted) {
    return (
      <div className="sponsor-thanks" role="status">
        <h2 ref={thanksHeadingRef} tabIndex={-1}>
          Thanks for the note.
        </h2>
        <p>Your email app should open with a message to {SPONSOR_INQUIRY_EMAIL}.</p>
        <p>
          If it doesn’t, email{" "}
          <a href={`mailto:${SPONSOR_INQUIRY_EMAIL}`}>{SPONSOR_INQUIRY_EMAIL}</a>{" "}
          and include your business name and how to reach you.
        </p>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => {
            setSubmitted(false);
            setFields(EMPTY_SPONSOR_INTEREST);
            setErrors({});
            requestAnimationFrame(() => firstFieldRef.current?.focus());
          }}
        >
          Send another note
        </button>
      </div>
    );
  }

  const errorEntries = FIELDS.filter((field) => errors[field.name]);
  const errorSummaryId = `${formId}-errors`;

  return (
    <form
      className="sponsor-form"
      onSubmit={onSubmit}
      noValidate
      action="#"
      method="post"
      aria-describedby={errorEntries.length > 0 ? errorSummaryId : undefined}
    >
      {errorEntries.length > 0 ? (
        <div className="form-errors" id={errorSummaryId} role="alert" tabIndex={-1}>
          <p>
            <strong>Please fix the following:</strong>
          </p>
          <ul>
            {errorEntries.map((field) => (
              <li key={field.name}>
                <a href={`#${formId}-${field.name}`}>{errors[field.name]}</a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className={`sponsor-field${errors.business ? " sponsor-field-error" : ""}`}>
        <label htmlFor={`${formId}-business`}>
          Business name <span className="req" aria-hidden="true">*</span>
          <span className="visually-hidden"> (required)</span>
        </label>
        <input
          ref={firstFieldRef}
          id={`${formId}-business`}
          name="business"
          type="text"
          autoComplete="organization"
          required
          aria-required="true"
          aria-invalid={errors.business ? true : undefined}
          aria-describedby={errors.business ? `${formId}-business-error` : undefined}
          value={fields.business}
          onChange={(event) => update("business", event.target.value)}
        />
        {errors.business ? (
          <p className="field-error" id={`${formId}-business-error`}>
            {errors.business}
          </p>
        ) : null}
      </div>

      <div className={`sponsor-field${errors.contact ? " sponsor-field-error" : ""}`}>
        <label htmlFor={`${formId}-contact`}>
          Contact name <span className="req" aria-hidden="true">*</span>
          <span className="visually-hidden"> (required)</span>
        </label>
        <input
          id={`${formId}-contact`}
          name="contact"
          type="text"
          autoComplete="name"
          required
          aria-required="true"
          aria-invalid={errors.contact ? true : undefined}
          aria-describedby={errors.contact ? `${formId}-contact-error` : undefined}
          value={fields.contact}
          onChange={(event) => update("contact", event.target.value)}
        />
        {errors.contact ? (
          <p className="field-error" id={`${formId}-contact-error`}>
            {errors.contact}
          </p>
        ) : null}
      </div>

      <div className={`sponsor-field${errors.email ? " sponsor-field-error" : ""}`}>
        <label htmlFor={`${formId}-email`}>
          Email <span className="req" aria-hidden="true">*</span>
          <span className="visually-hidden"> (required)</span>
        </label>
        <input
          id={`${formId}-email`}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          aria-required="true"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${formId}-email-error` : undefined}
          value={fields.email}
          onChange={(event) => update("email", event.target.value)}
        />
        {errors.email ? (
          <p className="field-error" id={`${formId}-email-error`}>
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="sponsor-field">
        <label htmlFor={`${formId}-phone`}>
          Phone <span className="sponsor-optional">(optional)</span>
        </label>
        <input
          id={`${formId}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={fields.phone}
          onChange={(event) => update("phone", event.target.value)}
        />
      </div>

      <div className="sponsor-field">
        <label htmlFor={`${formId}-school`}>School <span className="sponsor-optional">(optional)</span></label>
        <input
          id={`${formId}-school`}
          name="school"
          type="text"
          autoComplete="organization"
          value={fields.school}
          onChange={(event) => update("school", event.target.value)}
        />
      </div>

      <div className="sponsor-field">
        <label htmlFor={`${formId}-level`}>Level <span className="sponsor-optional">(optional)</span></label>
        <select
          id={`${formId}-level`}
          name="level"
          value={fields.level}
          onChange={(event) => update("level", event.target.value as SponsorLevel)}
        >
          <option value="">No preference</option>
          {SPONSOR_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </div>

      <div className="sponsor-field">
        <label htmlFor={`${formId}-note`}>Note <span className="sponsor-optional">(optional)</span></label>
        <textarea
          id={`${formId}-note`}
          name="note"
          rows={5}
          value={fields.note}
          onChange={(event) => update("note", event.target.value)}
        />
      </div>

      <button type="submit" className="button">
        Send a note (opens your email app)
      </button>
    </form>
  );
}
