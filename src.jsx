import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  LayoutGrid,
  Wallet,
  ClipboardCheck,
  ShoppingCart,
  Plus,
  ArrowRight,
  ChevronDown,
  CalendarDays,
  UserPlus,
  Wifi,
  Zap,
  ShoppingBag,
  Receipt,
  Check,
  X,
  Trash2,
  Copy,
  Users,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "./style.css";
import "@fontsource-variable/nunito";
import "./play.css";
import { Pip, useGuide, lines } from "./Pip";
function lean(e, magnet = false) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget,
    rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5,
    y = (e.clientY - rect.top) / rect.height - 0.5;
  el.style.setProperty(
    "--lean",
    magnet
      ? "translate(" + x * 8 + "px," + y * 8 + "px)"
      : "rotateX(" + -y * 3 + "deg) rotateY(" + x * 3 + "deg)",
  );
}
function Modal({ children, close }) {
  const ref = React.useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="RoomSync editor"
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      {children}
    </dialog>
  );
}

const tabs = ["Overview", "Expenses", "Chores", "Groceries"],
  icons = [LayoutGrid, Wallet, ClipboardCheck, ShoppingCart],
  types = ["", "expense", "chore", "grocery item"];
const day = (offset = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("sv-SE");
};
const dateLabel = (d) =>
  d === day()
    ? "Today"
    : d === day(1)
      ? "Tomorrow"
      : d === day(-1)
        ? "Yesterday"
        : new Date(d + "T12:00").toLocaleString("en-US", {
            month: "short",
            day: "numeric",
          });
const money = (n) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const seed = {
  name: "Maple House",
  members: ["Alex", "Maya", "Ryan", "Sofia"],
  demo: true,
  items: [
    ["Electricity bill", 0, 2400],
    ["Weekly groceries", 1, 1600],
    ["Wi-Fi bill", 2, 800],
    ["Clean kitchen", 0],
    ["Take out trash", 2],
    ["Vacuum living room", 1],
    ["Wash dishes", 3],
    ["Milk", "1 L"],
    ["Eggs", "12 pcs"],
    ["Bread", "1 loaf"],
    ["Bananas", "6 pcs"],
    ["Rice", "2 kg"],
  ].map(([name, p, amount], i) => ({
    id: i,
    name,
    p,
    amount,
    type: i < 3 ? 1 : i < 7 ? 2 : 3,
    date: day(i < 3 ? -i : i < 5 ? 0 : i - 4),
    done: i === 6 || i === 11,
    count: 4,
  })),
};
async function api(id = "", body) {
  let res = await fetch("/api" + (id ? "/" + id : ""), {
    method: body ? (id ? "PUT" : "POST") : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok)
    throw Error(
      res.status === 409
        ? "Someone updated the room. Reload and try again."
        : "Could not access this room. Check your link or connection.",
    );
  return res.json();
}
function openRoom(doc) {
  localStorage.lastRoom = doc._id;
  history.replaceState(null, "", "#" + doc._id);
  return doc;
}
function App({ initial }) {
  const [doc, set] = state(initial),
    [page, setPage] = state(0),
    [modal, show] = state(null),
    [me, choose] = state(Number(localStorage[doc._id] || 0)),
    [busy, lock] = state(false),
    [copied, copy] = state(false);
  const guide = useGuide(page);
  const [error, report] = state("");
  useEffect(() => {
    report("");
  }, [modal]);
  function fail(text) {
    report(text);
    guide.say("Let’s try again", "curious");
  }
  const { room: r } = doc,
    { members: m, items } = r;
  useEffect(() => {
    let timer = setInterval(async () => {
      try {
        const fresh = await api(doc._id);
        set((old) => (fresh.rev > old.rev ? fresh : old));
      } catch {}
    }, 5000);
    return () => clearInterval(timer);
  }, [doc._id]);
  async function save(room) {
    lock(true);
    try {
      set(await api(doc._id, { room, rev: doc.rev }));
      show(null);
      guide.say(
        room.items.some(
          (item, i) => item.done && items[i]?.id === item.id && !items[i].done,
        )
          ? lines.done
          : lines.saved,
        "happy",
      );
    } catch (e) {
      fail(e.message);
    } finally {
      lock(false);
    }
  }
  function avatar(i) {
    return r.demo && i < 4 ? (
      <img
        className="avatar"
        alt={m[i]}
        src={"/" + [32, 44, 52, 68][i] + ".jpg"}
      />
    ) : (
      <span className="avatar">{m[i][0]}</span>
    );
  }
  function add(type) {
    show({ type: type || 1, p: type === 3 ? "" : me, date: day() });
  }
  function submit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    for (let key in f) f[key] = f[key].trim();
    if (!f.name) return fail("Enter a name");
    if (modal === "create") {
      if (!f.person) return fail("Enter your name");
      api("", { name: f.name, members: [f.person], items: [] })
        .then((d) => {
          openRoom(d);
          location.reload();
        })
        .catch((e) => fail(e.message));
      return;
    }
    if (modal === "room") {
      if (m.includes(f.name)) return fail("Choose a distinct name");
      return save({ ...r, members: [...m, f.name] });
    }
    const entry = {
      count: m.length,
      id:
        crypto.randomUUID?.() ??
        crypto.getRandomValues(new Uint32Array(4)).join("-"),
      ...modal,
      ...f,
    };
    if (entry.type !== 3) entry.p = Number(f.p);
    if (entry.type === 1) entry.amount = Number(f.amount);
    save({
      ...r,
      items:
        modal.id != null
          ? items.map((x) => (x.id === entry.id ? entry : x))
          : [entry, ...items],
    });
  }
  function go(i) {
    setPage(i);
    guide.say(
      items.some((x) => !i || x.type === i) ? lines.pages[i] : lines.empty,
      items.some((x) => !i || x.type === i) ? "normal" : "curious",
    );
    window.scrollTo(0, 0);
  }
  function panel(t) {
    const Icon = icons[t],
      list = items.filter((x) => x.type === t),
      done = list.filter((x) => x.done).length;
    const balance = (i) =>
      list.reduce(
        (s, x) =>
          s +
          (i < x.count ? (i === x.p ? x.amount : 0) - x.amount / x.count : 0),
        0,
      );
    const b = balance(me),
      percent = Math.round((done * 100) / list.length) || 0;
    return (
      <section
        onPointerMove={(e) => !page && lean(e)}
        key={t}
        className={"t" + t}
      >
        <div className="line">
          <i>
            <Icon />
          </i>
          <h2>{tabs[t]}</h2>
          <button
            className="plus"
            onPointerEnter={() => guide.say(lines.tips[t])}
            onFocus={() => guide.say(lines.tips[t])}
            aria-label={"Add " + types[t]}
            onClick={() => add(t)}
          >
            <Plus />
          </button>
        </div>
        <div className="summary">
          {t === 1 && (
            <div className="coins" aria-hidden="true">
              <span>₹</span>
            </div>
          )}
          {t === 1 ? (
            <>
              <small>
                {Math.abs(b) < 0.005
                  ? "All settled"
                  : b > 0
                    ? "You are owed"
                    : "You owe"}
              </small>
              <strong style={{ color: b < 0 ? "#bf5033" : undefined }}>
                {money(Math.abs(b))}
              </strong>
            </>
          ) : (
            <>
              <div className="line">
                <b>
                  {t === 2
                    ? list.length - done + " pending"
                    : list.length - done + " to buy"}
                </b>
                <small>
                  {done} of {list.length} {t === 2 ? "done" : "bought"}
                </small>
              </div>
              <div className="ring" style={{ "--progress": percent + "%" }}>
                <span>{percent}%</span>
              </div>
            </>
          )}
        </div>
        {page === 1 && (
          <div className="balances">
            {m.map((name, i) => (
              <p key={name}>
                {name} {balance(i) >= 0 ? "gets back" : "owes"}{" "}
                {money(Math.abs(balance(i)))}
              </p>
            ))}
          </div>
        )}
        {!list.length && (
          <button className="empty" onClick={() => add(t)}>
            <Pip mood="curious" />
            Add your first {types[t]}
          </button>
        )}
        {list.slice(0, page ? undefined : t === 1 ? 3 : 4).map((x) => {
          const Symbol = /electric/i.test(x.name)
            ? Zap
            : /wi-fi/i.test(x.name)
              ? Wifi
              : /grocer/i.test(x.name)
                ? ShoppingBag
                : Receipt;
          return (
            <div className="row" key={x.id}>
              {t === 1 ? (
                <i className={"bill b" + x.id}>
                  <Symbol size={19} />
                </i>
              ) : (
                <button
                  disabled={busy}
                  aria-label={"Toggle " + x.name}
                  className={"box " + (x.done ? "checked" : "")}
                  onClick={() =>
                    save({
                      ...r,
                      items: items.map((y) =>
                        y === x ? { ...y, done: !x.done } : y,
                      ),
                    })
                  }
                >
                  {x.done && <Check size={15} />}
                </button>
              )}
              <button
                className={"entry " + (x.done ? "done" : "")}
                onClick={() => show(x)}
              >
                <div>
                  <b>
                    {t === 3 && (
                      <span aria-hidden="true" className="food">
                        {{
                          milk: "🥛",
                          eggs: "🥚",
                          bread: "🍞",
                          bananas: "🍌",
                          rice: "🍚",
                          apples: "🍎",
                          coffee: "☕",
                          tomatoes: "🍅",
                        }[x.name.toLowerCase()] || "🛍️"}
                      </span>
                    )}
                    {x.name}
                  </b>
                  {t === 1 && (
                    <small>
                      {x.p === me ? "You" : m[x.p]} paid · {dateLabel(x.date)}
                    </small>
                  )}
                  {t === 2 && page > 0 && <small>{m[x.p]}</small>}
                </div>
                {t === 1 ? (
                  <b>{money(x.amount)}</b>
                ) : t === 2 ? (
                  <>
                    <small
                      className={x.date <= day() && !x.done ? "urgent" : ""}
                    >
                      {dateLabel(x.date)}
                    </small>
                    {avatar(x.p)}
                  </>
                ) : (
                  <small>{x.p}</small>
                )}
              </button>
            </div>
          );
        })}
        {!page && (
          <button className="more" onClick={() => go(t)}>
            View all {tabs[t].toLowerCase()} <ArrowRight size={16} />
          </button>
        )}
      </section>
    );
  }
  return (
    <div className={guide.paused ? "calm" : ""}>
      <header className={guide.dock ? "docked" : ""}>
        <nav>
          {guide.mini}
          <button className="logo" onClick={() => go(0)}>
            <i>
              <House size={23} />
            </i>
            RoomSync
          </button>
          <div className="tabs">
            {tabs.map((s, i) => {
              let Icon = icons[i];
              return (
                <button
                  key={s}
                  className={page === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon size={18} />
                  {s}
                </button>
              );
            })}
          </div>
          {guide.control}
          <button className="profile" onClick={() => show("room")}>
            {avatar(me)}
            {m[me]}
            <ChevronDown size={16} />
          </button>
        </nav>
        <div className="progress" />
      </header>
      <main>
        <aside>
          <small>
            <CalendarDays size={16} />
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </small>
          <h1>Hey, {m[me]}!</h1>
          <p>
            {items.filter(
              (x) => x.type === 2 && !x.done && x.p === me && x.date <= day(),
            ).length
              ? "You’ve got chores due. Let’s tackle them!"
              : "You’re all caught up on chores for today!"}
          </p>
          <button
            className="primary action"
            onPointerMove={(e) => lean(e, true)}
            onPointerEnter={() => guide.say(lines.tips[page])}
            onFocus={() => guide.say(lines.tips[page])}
            onClick={() => add(page)}
          >
            <Plus size={20} />
            Add {page ? types[page] : "new"}
          </button>
          {guide.buddy}
        </aside>
        <div className="heading">
          <h2>{page ? tabs[page] : r.name}</h2>
          <div className="people">
            {m.slice(0, 5).map((_, i) => (
              <span key={i}>{avatar(i)}</span>
            ))}
            <button onClick={() => show("room")}>
              {m.length} {m.length === 1 ? "member" : "members"}
            </button>
            <button className="invite" onClick={() => show("room")}>
              <UserPlus size={16} />
              Invite
            </button>
          </div>
        </div>
        <div className={error && !modal ? "error" : "notice"} role="status">
          {!modal && (error || guide.note?.text)}
        </div>
        <article className={page ? "full" : ""}>
          {page ? panel(page) : [1, 2, 3].map(panel)}
        </article>
      </main>
      {modal && (
        <Modal close={() => show(null)}>
          <form
            onInvalid={() => fail("Please check the highlighted field.")}
            onSubmit={submit}
          >
            {error && (
              <div role="alert" className="error">
                <Pip mood="curious" />
                {error}
              </div>
            )}
            <div className="line">
              <h2>
                {modal === "room"
                  ? "Household members"
                  : modal === "create"
                    ? "New household"
                    : (modal.id != null ? "Edit " : "Add ") + types[modal.type]}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => show(null)}
              >
                <X />
              </button>
            </div>
            {modal === "room" ? (
              <>
                <p>Select your name on this device.</p>
                {m.map((name, i) => (
                  <button
                    type="button"
                    className="member"
                    key={i}
                    onClick={() => {
                      localStorage[doc._id] = i;
                      choose(i);
                      show(null);
                    }}
                  >
                    {avatar(i)}
                    {name}
                    {me === i && <Check size={18} />}
                  </button>
                ))}
                <label>
                  New member
                  <input
                    required
                    maxLength="24"
                    name="name"
                    placeholder="Roommate’s name"
                  />
                </label>
                <button className="primary">Add member</button>
                <p>Anyone with this link can view and edit the household.</p>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(location.href);
                      copy(true);
                    } catch {
                      prompt("Copy this link", location.href);
                    }
                  }}
                >
                  <Copy size={17} />
                  {copied ? "Copied!" : "Copy invite link"}
                </button>
                <hr />
                <button type="button" onClick={() => show("create")}>
                  <Users size={18} />
                  Create a new household
                </button>
              </>
            ) : modal === "create" ? (
              <>
                <p>Save the current room link if you want to return later.</p>
                <label>
                  Household name
                  <input required name="name" maxLength="40" />
                </label>
                <label>
                  Your name
                  <input required name="person" maxLength="24" />
                </label>
                <button className="primary">Create household</button>
              </>
            ) : (
              <>
                {modal.id == null && (
                  <label>
                    Type
                    <select
                      value={modal.type}
                      onChange={(e) => add(+e.target.value)}
                    >
                      {tabs.slice(1).map((s, i) => (
                        <option key={s} value={i + 1}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  Name
                  <input
                    autoFocus
                    required
                    name="name"
                    maxLength="60"
                    defaultValue={modal.name}
                  />
                </label>
                {modal.type === 1 && (
                  <label>
                    Amount (₹)
                    <input
                      required
                      type="number"
                      step=".01"
                      min=".01"
                      max="99999999"
                      name="amount"
                      defaultValue={modal.amount}
                    />
                    Split equally among {modal.count || m.length} members
                  </label>
                )}
                {modal.type === 3 ? (
                  <label>
                    Quantity
                    <input
                      name="p"
                      placeholder="e.g. 1 kg"
                      maxLength="20"
                      defaultValue={modal.p}
                    />
                  </label>
                ) : (
                  <>
                    <label>
                      {modal.type === 1 ? "Paid by" : "Assigned to"}
                      <select name="p" defaultValue={modal.p}>
                        {m
                          .slice(0, modal.type === 1 ? modal.count : undefined)
                          .map((n, i) => (
                            <option key={n} value={i}>
                              {n}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label>
                      {modal.type === 1 ? "Date" : "Due date"}
                      <input
                        required
                        name="date"
                        type="date"
                        defaultValue={modal.date}
                      />
                    </label>
                  </>
                )}
                <div className="line">
                  {modal.id != null && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        confirm("Delete this entry?") &&
                        save({
                          ...r,
                          items: items.filter((x) => x.id !== modal.id),
                        })
                      }
                    >
                      <Trash2 size={17} />
                      Delete
                    </button>
                  )}
                  <button disabled={busy} className="primary">
                    Save
                  </button>
                </div>
              </>
            )}
          </form>
        </Modal>
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root"));
const id = location.hash.slice(1) || localStorage.lastRoom;
(id ? api(id) : api("", seed))
  .then((d) => root.render(<App initial={openRoom(d)} />))
  .catch((e) =>
    root.render(
      <main className="lost calm">
        <Pip mood="curious" />
        <h1>Lost your room?</h1>
        <p>{e.message}</p>
        <button className="primary" onClick={() => location.reload()}>
          Try again
        </button>
      </main>,
    ),
  );
window.onhashchange = () => location.reload();
