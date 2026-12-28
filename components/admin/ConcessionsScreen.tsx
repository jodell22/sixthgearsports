"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { canEditConcessions } from "@/lib/admin-demo";
import { DIETARY_TAGS, MENU_CATEGORIES, PAYMENT_OPTIONS, type ConcessionStand, type DietaryTag, type MenuCategory, type MenuItem } from "@/lib/game-day";
import { useAdmin } from "./AdminProvider";
import { ConfirmDialog, Field, SideDrawer } from "./AdminDialogs";

export function ConcessionsScreen() {
  const { state, dispatch, announce, setLeaveGuard } = useAdmin();
  const canEdit = canEditConcessions(state.role);
  const [category, setCategory] = useState<"All" | MenuCategory>("All");
  const [standEdit, setStandEdit] = useState<ConcessionStand | null>(null);
  const [standBaseline, setStandBaseline] = useState<ConcessionStand | null>(null);
  const [standLeave, setStandLeave] = useState(false);
  const standLeaveRef = useRef(false);
  const [itemEdit, setItemEdit] = useState<MenuItem | null>(null);
  const [itemBaseline, setItemBaseline] = useState<MenuItem | null>(null);
  const [itemLeave, setItemLeave] = useState(false);
  const itemLeaveRef = useRef(false);
  const [removing, setRemoving] = useState<MenuItem | null>(null);
  const [removingStand, setRemovingStand] = useState<ConcessionStand | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saveStandRef = useRef<() => boolean>(() => false);
  const saveItemRef = useRef<() => boolean>(() => false);
  standLeaveRef.current = standLeave;
  itemLeaveRef.current = itemLeave;

  function openStand(stand: ConcessionStand) {
    setErrors({});
    setStandLeave(false);
    setStandBaseline({ ...stand, payments: [...stand.payments] });
    setStandEdit({ ...stand, payments: [...stand.payments] });
  }

  function standDirty() {
    if (!standEdit || !standBaseline) return false;
    return (
      standEdit.name !== standBaseline.name ||
      standEdit.location !== standBaseline.location ||
      standEdit.hours !== standBaseline.hours ||
      standEdit.note !== standBaseline.note ||
      standEdit.payments.join("|") !== standBaseline.payments.join("|")
    );
  }

  function closeStand() {
    setStandLeave(false);
    setStandEdit(null);
    setStandBaseline(null);
  }

  function requestCloseStand() {
    if (standLeaveRef.current || removingStand) return;
    if (standDirty()) setStandLeave(true);
    else closeStand();
  }

  useEffect(() => {
    if (!standEdit) return;
    const first = errors.name ? "stand-name" : errors.location ? "stand-location" : errors.hours ? "stand-hours" : "";
    if (!first) return;
    const id = window.requestAnimationFrame(() => document.getElementById(first)?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [errors, standEdit]);

  const menu = state.concessions.menu;
  const rows = useMemo(() => (category === "All" ? menu : menu.filter((m) => m.category === category)), [menu, category]);

  function saveStand() {
    if (!standEdit) return false;
    const next: Record<string, string> = {};
    if (!standEdit.name.trim()) next.name = "Enter a stand name.";
    if (!standEdit.location.trim()) next.location = "Enter a location.";
    if (!standEdit.hours.trim()) next.hours = "Enter hours.";
    setErrors(next);
    if (Object.keys(next).length) {
      window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(".a-drawer [aria-invalid='true']")?.focus();
      });
      return false;
    }
    dispatch({ type: "standSave", stand: standEdit });
    announce(`${standEdit.name} saved.`);
    closeStand();
    return true;
  }
  saveStandRef.current = saveStand;

  function itemDirty() {
    if (!itemEdit || !itemBaseline) return false;
    return (
      itemEdit.name !== itemBaseline.name ||
      itemEdit.category !== itemBaseline.category ||
      itemEdit.price !== itemBaseline.price ||
      itemEdit.dietary.join("|") !== itemBaseline.dietary.join("|") ||
      itemEdit.soldOut !== itemBaseline.soldOut
    );
  }

  function openItem(item: MenuItem) {
    setErrors({});
    setItemLeave(false);
    setItemBaseline({ ...item, dietary: [...item.dietary] });
    setItemEdit({ ...item, dietary: [...item.dietary] });
  }

  function closeItem() {
    setItemLeave(false);
    setItemEdit(null);
    setItemBaseline(null);
  }

  function requestCloseItem() {
    if (itemLeaveRef.current || removing) return;
    if (itemDirty()) setItemLeave(true);
    else closeItem();
  }

  function saveItem() {
    if (!itemEdit) return false;
    const next: Record<string, string> = {};
    if (!itemEdit.name.trim()) next.name = "Enter an item name.";
    if (!/^\$?\d+(\.\d{2})?$/.test(itemEdit.price.trim())) next.price = "Enter a sample price like $3.00.";
    setErrors(next);
    if (Object.keys(next).length) {
      window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(".a-drawer [aria-invalid='true']")?.focus();
      });
      return false;
    }
    const price = itemEdit.price.startsWith("$") ? itemEdit.price : `$${itemEdit.price}`;
    dispatch({ type: "menuSave", item: { ...itemEdit, name: itemEdit.name.trim(), price } });
    announce(`${itemEdit.name.trim()} saved.`);
    closeItem();
    return true;
  }
  saveItemRef.current = saveItem;

  const standIsDirty = standDirty();
  const itemIsDirty = itemDirty();

  useEffect(() => {
    if (!canEdit || (!standIsDirty && !itemIsDirty)) {
      setLeaveGuard(null);
      return;
    }
    if (standIsDirty) {
      setLeaveGuard({
        title: `Save changes to ${standEdit?.name.trim() || "this stand"}?`,
        body: "You changed this stand. If you leave now, those changes are lost.",
        save: () => saveStandRef.current(),
        discard: () => closeStand(),
        saveLabel: "Save changes",
        discardLabel: "Discard",
      });
      return;
    }
    setLeaveGuard({
      title: `Save changes to ${itemEdit?.name.trim() || "this menu item"}?`,
      body: "You changed this menu item. If you leave now, those changes are lost.",
      save: () => saveItemRef.current(),
      discard: () => closeItem(),
      saveLabel: "Save changes",
      discardLabel: "Discard",
    });
  }, [canEdit, standIsDirty, itemIsDirty, standEdit?.name, itemEdit?.name, setLeaveGuard]);

  useEffect(() => () => setLeaveGuard(null), [setLeaveGuard]);

  return (
    <>
      <div className="a-page-h">
        <div>
          <p className="a-eyebrow">/demo/admin · Game Day</p>
          <h1>Concessions</h1>
          <p className="a-sub">Stands, hours, payment options, and live menu prices shown to fans at the stadium.</p>
        </div>
        <div className="a-head-acts">
          {canEdit ? (
            <>
              <button
                type="button"
                className="a-btn"
                onClick={() => openStand({ id: `stand-${Date.now()}`, name: "", location: "", hours: "", payments: ["Card / Tap to Pay"], note: "", open: true })}
              >
                + Add stand
              </button>
              <button
                type="button"
                className="a-btn pri"
                onClick={() => openItem({ id: `item-${Date.now()}`, name: "", category: "Snacks", price: "$2.00", dietary: [], soldOut: false })}
              >
                + Add menu item
              </button>
            </>
          ) : null}
          <Link className="a-text-link" href="/demo#info">
            Preview in fan program ↗
          </Link>
        </div>
      </div>

      {!canEdit ? <p className="a-note">Viewing as Cheer — switch to School or Booster club to edit concessions.</p> : null}

      {state.concessions.stands.length === 0 ? (
        <div className="a-empty a-card a-panel">
          <p className="a-b">No stands yet.</p>
          <p className="a-m">Add a stand to show it in the fan program.</p>
          {canEdit ? (
            <button
              type="button"
              className="a-btn pri"
              onClick={() => openStand({ id: `stand-${Date.now()}`, name: "", location: "", hours: "", payments: ["Card / Tap to Pay"], note: "", open: true })}
            >
              + Add stand
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="a-stand-grid">
        {state.concessions.stands.map((stand) => (
          <article key={stand.id} className="a-card a-panel a-stand-card">
            <div className="a-ph">
              <h2 className="a-stand-name">{stand.name}</h2>
              {canEdit ? (
                <button type="button" className={`a-switch${stand.open ? " on" : ""}`} aria-pressed={stand.open} onClick={() => { dispatch({ type: "standToggle", id: stand.id }); announce(`${stand.name} marked ${stand.open ? "closed" : "open"}.`); }}>
                  {stand.open ? "Open tonight" : "Closed"}
                </button>
              ) : (
                <span className={`a-chip ${stand.open ? "ok" : "draft"}`}>{stand.open ? "Open tonight" : "Closed"}</span>
              )}
            </div>
            <p className="a-m">{stand.location}</p>
            <p>{stand.hours}</p>
            <div className="a-pay-pills">
              {stand.payments.map((p) => (
                <span key={p} className="a-pill grey">
                  {p}
                </span>
              ))}
            </div>
            {stand.note ? <p className="a-m a-mt">{stand.note}</p> : null}
            {canEdit ? (
              <button type="button" className="a-btn sm a-mt" onClick={() => openStand(stand)}>
                Edit
              </button>
            ) : null}
          </article>
        ))}
      </div>

      <div className="a-tabs a-mt" role="tablist" aria-label="Menu categories">
        {(["All", ...MENU_CATEGORIES] as ("All" | MenuCategory)[]).map((c) => {
          const count = c === "All" ? menu.length : menu.filter((m) => m.category === c).length;
          return (
            <button key={c} type="button" role="tab" aria-selected={category === c} className={category === c ? "on" : ""} onClick={() => setCategory(c)}>
              {c} ({count})
            </button>
          );
        })}
      </div>

      <div className="a-card">
        <table className="a-table a-stack">
          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Sample price</th>
              <th>Dietary</th>
              <th>Sold out</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td data-label="Item">
                  <span className="a-b">{item.name}</span> {item.soldOut ? <span className="a-chip bad">Sold out</span> : null}
                </td>
                <td data-label="Category">{item.category}</td>
                <td data-label="Sample price">{item.price}</td>
                <td data-label="Dietary">{item.dietary.length ? item.dietary.map((d) => <span key={d} className="a-pill grey">{d}</span>) : "—"}</td>
                <td data-label="Sold out">
                  <button
                    type="button"
                    className={`a-switch${item.soldOut ? " on sold" : ""}`}
                    aria-pressed={item.soldOut}
                    disabled={!canEdit}
                    onClick={() => {
                      dispatch({ type: "menuSoldOut", id: item.id, soldOut: !item.soldOut });
                      announce(item.soldOut ? `${item.name} is available again.` : `${item.name} marked sold out.`);
                    }}
                  >
                    {item.soldOut ? "Sold out" : "Available"}
                  </button>
                </td>
                <td className="a-end">
                  {canEdit ? (
                    <span className="a-acts">
                      <button type="button" className="a-btn sm" onClick={() => openItem(item)}>
                        Edit
                      </button>
                      <button type="button" className="a-btn sm danger" onClick={() => setRemoving(item)}>
                        Remove
                      </button>
                    </span>
                  ) : (
                    <span className="a-m">View only</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {standEdit ? (
        <SideDrawer
          title={state.concessions.stands.some((s) => s.id === standEdit.id) ? "Edit stand" : "Add stand"}
          onClose={requestCloseStand}
          footer={
            <>
              {state.concessions.stands.some((s) => s.id === standEdit.id) ? (
                <button type="button" className="a-btn danger" onClick={() => setRemovingStand(standEdit)}>
                  Remove stand
                </button>
              ) : (
                <span />
              )}
              <span className="a-drawer-acts">
                <button type="button" className="a-btn" onClick={requestCloseStand}>Cancel</button>
                <button type="button" className="a-btn pri" onClick={saveStand}>Save</button>
              </span>
            </>
          }
        >
          <Field label="Stand name" hint="Shown to fans in the program." error={errors.name}>
            <input id="stand-name" value={standEdit.name} placeholder="North Express" onChange={(e) => setStandEdit({ ...standEdit, name: e.target.value })} />
          </Field>
          <Field label="Location" hint="Where fans should go." error={errors.location}>
            <input id="stand-location" value={standEdit.location} placeholder="North concourse" onChange={(e) => setStandEdit({ ...standEdit, location: e.target.value })} />
          </Field>
          <Field label="Hours" hint="Shown under the stand name." error={errors.hours}>
            <input id="stand-hours" value={standEdit.hours} placeholder="Opens 5:30 PM" onChange={(e) => setStandEdit({ ...standEdit, hours: e.target.value })} />
          </Field>
          <Field label="Booster note" hint="Optional. Fans see this under the payment options.">
            <input value={standEdit.note} placeholder="Booster club runs this stand." onChange={(e) => setStandEdit({ ...standEdit, note: e.target.value })} />
          </Field>
          <fieldset className="a-payset">
            <legend>Payments</legend>
            <p className="a-hint">Fans see every option you check.</p>
            <div className="a-pay-chips">
              {PAYMENT_OPTIONS.map((p) => {
                const on = standEdit.payments.includes(p);
                return (
                  <label key={p} className={`a-paychip${on ? " on" : ""}`}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        setStandEdit({
                          ...standEdit,
                          payments: on ? standEdit.payments.filter((x) => x !== p) : [...standEdit.payments, p],
                        })
                      }
                    />
                    {p}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </SideDrawer>
      ) : null}

      {itemEdit ? (
        <SideDrawer
          title={state.concessions.menu.some((m) => m.id === itemEdit.id) ? "Edit menu item" : "Add menu item"}
          onClose={requestCloseItem}
          footer={
            <>
              <button type="button" className="a-btn" onClick={requestCloseItem}>Cancel</button>
              <button type="button" className="a-btn pri" onClick={saveItem}>Save</button>
            </>
          }
        >
          <Field label="Item" error={errors.name}><input value={itemEdit.name} placeholder="Soft pretzel" onChange={(e) => setItemEdit({ ...itemEdit, name: e.target.value })} /></Field>
          <Field label="Category">
            <select value={itemEdit.category} onChange={(e) => setItemEdit({ ...itemEdit, category: e.target.value as MenuCategory })}>
              {MENU_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Sample price" hint="Sample prices only." error={errors.price}><input value={itemEdit.price} placeholder="$3.00" onChange={(e) => setItemEdit({ ...itemEdit, price: e.target.value })} /></Field>
          <fieldset className="a-payset">
            <legend>Dietary tags</legend>
            <div className="a-pay-chips">
              {DIETARY_TAGS.map((tag) => {
                const on = itemEdit.dietary.includes(tag);
                return (
                  <label key={tag} className={`a-paychip${on ? " on" : ""}`}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        setItemEdit({
                          ...itemEdit,
                          dietary: on ? itemEdit.dietary.filter((d) => d !== tag) : [...itemEdit.dietary, tag as DietaryTag],
                        })
                      }
                    />
                    {tag}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </SideDrawer>
      ) : null}

      {removingStand ? (
        <ConfirmDialog
          title={`Remove ${removingStand.name}?`}
          body="Fans will no longer see this stand. You can undo this right after."
          confirmLabel="Remove stand"
          danger
          onCancel={() => setRemovingStand(null)}
          onConfirm={() => {
            const before = state;
            dispatch({ type: "standRemove", id: removingStand.id });
            announce(`Removed ${removingStand.name}. Fans no longer see this stand. You can undo this right after.`, before);
            setRemovingStand(null);
            closeStand();
          }}
        />
      ) : null}

      {standLeave && standEdit ? (
        <ConfirmDialog
          title={`Save changes to ${standEdit.name.trim() || "this stand"}?`}
          body="You changed this stand. If you leave now, those changes are lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          saveLabel="Save changes"
          danger
          onCancel={() => setStandLeave(false)}
          onConfirm={closeStand}
          onSave={() => {
            setStandLeave(false);
            saveStand();
          }}
        />
      ) : null}

      {itemLeave && itemEdit ? (
        <ConfirmDialog
          title={`Save changes to ${itemEdit.name.trim() || "this menu item"}?`}
          body="You changed this menu item. If you leave now, those changes are lost."
          cancelLabel="Keep editing"
          confirmLabel="Discard"
          saveLabel="Save changes"
          danger
          onCancel={() => setItemLeave(false)}
          onConfirm={closeItem}
          onSave={() => {
            setItemLeave(false);
            saveItem();
          }}
        />
      ) : null}

      {removing ? (
        <ConfirmDialog
          title={`Remove ${removing.name} from the menu?`}
          body="You can undo this right after."
          confirmLabel="Remove item"
          danger
          onCancel={() => setRemoving(null)}
          onConfirm={() => {
            const before = state;
            dispatch({ type: "menuRemove", id: removing.id });
            announce(`Removed ${removing.name} from the menu. You can undo this right after.`, before);
            setRemoving(null);
          }}
        />
      ) : null}
    </>
  );
}
