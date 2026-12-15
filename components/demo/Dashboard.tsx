"use client";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft, ArrowUpRight, BadgePercent, Bot, Building2, Check, ChevronRight,
  CircleHelp, Compass, CreditCard, Gift, Globe2, Home, Hotel, Landmark, Loader2,
  MapPin, Plane, Plus, Search, ShieldCheck, ShoppingBag, Sparkles, Target,
  Wallet, Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FinancialProfile } from "@/lib/types";
import { api } from "@/lib/api/client";
import { demoProfile } from "@/lib/demo/data";
import { billsTotal, healthScore, inr, monthlySpending, safeToSpend, spendingByCategory } from "@/lib/finance/calc";
import { Badge, Button, Card } from "@/components/ui";
import { Chat } from "./Chat";

type Module = "Home" | "Payments" | "Rewards" | "Neighborhood" | "Marketplace" | "AI Agent" | "Wallet" | "Travel" | "Financial Services" | "Profile";
const NAV: { name: Module; icon: LucideIcon; group: string }[] = [
  { name: "Home", icon: Home, group: "Overview" },
  { name: "Payments", icon: Zap, group: "Everyday" },
  { name: "Rewards", icon: Gift, group: "Everyday" },
  { name: "Neighborhood", icon: Compass, group: "Discover" },
  { name: "Marketplace", icon: ShoppingBag, group: "Discover" },
  { name: "Travel", icon: Plane, group: "Discover" },
  { name: "AI Agent", icon: Bot, group: "Intelligence" },
  { name: "Wallet", icon: Wallet, group: "Money" },
  { name: "Financial Services", icon: Landmark, group: "Money" },
  { name: "Profile", icon: Building2, group: "Account" },
];
const merchants = [
  { name: "Third Wave Coffee", type: "Café", area: "Indiranagar", offer: "10% back in REVIO points", tag: "Coffee" },
  { name: "Cult.fit", type: "Fitness", area: "Koramangala", offer: "20% off your first month", tag: "Fitness" },
  { name: "The Pizza Bakery", type: "Restaurant", area: "Indiranagar", offer: "Earn 5x points", tag: "Dining" },
  { name: "Looks Salon", type: "Salon", area: "HSR Layout", offer: "15% back in REVIO points", tag: "Beauty" },
  { name: "PVR Cinemas", type: "Entertainment", area: "Whitefield", offer: "2x points on tickets", tag: "Activities" },
];
const products = [
  { name: "Noise smartwatch", category: "Electronics", price: 4999, points: 4999, note: "Redeem points or pay the balance" },
  { name: "Daily essentials hamper", category: "Lifestyle", price: 1499, points: 1499, note: "Partner marketplace · demo" },
  { name: "Wireless earbuds", category: "Electronics", price: 2999, points: 2999, note: "Popular reward" },
];
const money = (n: number) => inr(n);
function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[.16em] text-sage-700">{eyebrow}</p><h1 className="mt-1 font-serif text-3xl md:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm text-mute">{description}</p></div>;
}
function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return <Card><p className="text-xs text-mute">{label}</p><p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>{hint && <p className="mt-1 text-xs text-mute">{hint}</p>}</Card>;
}
function DemoAction({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <Button onClick={onClick}>{children}</Button>;
}

export function Dashboard() {
  const [profile, setProfile] = useState<FinancialProfile>(demoProfile);
  const [module, setModule] = useState<Module>("Home");
  const [points, setPoints] = useState(12450);
  const [notice, setNotice] = useState("");
  const [paidBills, setPaidBills] = useState<string[]>([]);
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const [savedMerchants, setSavedMerchants] = useState<string[]>([]);
  const [merchantFilter, setMerchantFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [autopilot, setAutopilot] = useState(false);
  const [sip, setSip] = useState(3000);
  const [trip, setTrip] = useState("Goa");
  const [travelSearched, setTravelSearched] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    api.getProfile().then((r) => {
      if (active && r.data) setProfile(r.data);
      // Keep the fully interactive synthetic demo available if the API is offline.
      if (active) setProfileLoaded(true);
    }).catch(() => { if (active) setProfileLoaded(true); });
    return () => { active = false; };
  }, []);

  const spend = monthlySpending(profile);
  const categories = spendingByCategory(profile);
  const billDue = profile.bills.filter((b) => !paidBills.includes(b.id));
  const filteredMerchants = useMemo(() => merchants.filter((m) =>
    (merchantFilter === "All" || m.tag === merchantFilter) &&
    (m.name + " " + m.area + " " + m.type).toLowerCase().includes(search.toLowerCase())
  ), [merchantFilter, search]);
  const flash = (message: string) => { setNotice(message); };
  const navGroups = ["Overview", "Everyday", "Discover", "Intelligence", "Money", "Account"];

  function home() {
    return <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-mute">Good morning, Aarav 👋</p><h1 className="font-serif text-3xl md:text-4xl">Your life, in sync.</h1><p className="mt-2 text-sm text-mute">Your money, rewards and neighborhood—together in one place.</p></div><Badge tone="amber">INVESTOR DEMO</Badge></div>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Stat label="Available balance" value={money(profile.availableBalance)} hint="Across connected accounts · simulated" /><Stat label="REVIO points" value={points.toLocaleString("en-IN")} hint="Ready to use" /><Stat label="Bills due" value={money(billsTotal({ ...profile, bills: billDue }))} hint={billDue.length + " upcoming payments"} /><Stat label="Safe to spend" value={money(safeToSpend(profile))} hint="Estimated this month" /></div>
      <div className="mt-5 grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card><div className="flex items-center justify-between"><div><p className="text-xs text-mute">REVIO intelligence</p><h2 className="mt-1 text-xl font-semibold">Your personal intelligence layer</h2></div><span className="rounded-xl bg-sage-50 p-3 text-sage-700"><Sparkles /></span></div><p className="mt-2 text-sm text-mute">Explore how one agent can connect financial context, recurring payments, rewards and everyday plans.</p><div className="mt-4 flex flex-wrap gap-2"><DemoAction onClick={() => setModule("AI Agent")}>Talk to REVIO <ChevronRight size={15} /></DemoAction><Button variant="ghost" onClick={() => setModule("Payments")}>Review bills</Button></div></Card>
        <Card><div className="flex items-center justify-between"><h2 className="font-semibold">Monthly financial health</h2><Badge>{healthScore(profile)}/100</Badge></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-sage-500" style={{ width: healthScore(profile) + "%" }} /></div><div className="mt-3 flex justify-between text-sm"><span className="text-mute">Spending this month</span><b>{money(spend)}</b></div><div className="mt-1 flex justify-between text-sm"><span className="text-mute">Monthly income</span><b>{money(profile.monthlyIncome)}</b></div></Card>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Upcoming payments</h2><button onClick={() => setModule("Payments")} className="text-xs font-medium text-sage-700">View all</button></div>{billDue.slice(0, 3).map((b) => <div key={b.id} className="flex items-center justify-between border-t border-line py-3 text-sm"><div><b>{b.name}</b><p className="text-xs text-mute">Due {b.dueDate}</p></div><span>{money(b.amount)}</span></div>)}</Card>
        <Card><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Around your neighborhood</h2><button onClick={() => setModule("Neighborhood")} className="text-xs font-medium text-sage-700">Explore</button></div>{merchants.slice(0, 3).map((m) => <div key={m.name} className="flex items-center justify-between border-t border-line py-3 text-sm"><div><b>{m.name}</b><p className="text-xs text-mute">{m.type} · {m.area}</p></div><Badge>{m.offer}</Badge></div>)}</Card>
      </div>
      <div className="mt-5"><h2 className="mb-3 font-semibold">Explore REVIO</h2><div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">{NAV.filter((n) => !["Home", "Profile"].includes(n.name)).map(({ name, icon: Icon }) => <button key={name} onClick={() => setModule(name)} className="rounded-xl border border-line bg-white p-4 text-left transition hover:border-sage-500 hover:bg-sage-50"><Icon className="mb-3 text-sage-700" size={21} /><b className="block text-sm">{name}</b><span className="mt-1 block text-xs text-mute">Open module <ChevronRight className="inline" size={12} /></span></button>)}</div></div>
    </>;
  }

  function payments() {
    return <><SectionTitle eyebrow="Everyday money" title="Payments & household bills" description="Keep rent and recurring household expenses organized, review payment details and track your payment history." />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3"><Stat label="Total due" value={money(billsTotal({ ...profile, bills: billDue }))} /><Stat label="Paid in this demo" value={String(paidBills.length)} hint="Simulated payments" /><Stat label="Payment methods" value="UPI · Cards" hint="Illustrative options" /></div>
      <Card><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Household payments</h2><Badge tone="amber">SIMULATED</Badge></div>{profile.bills.map((b) => { const done = paidBills.includes(b.id); return <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4"><div><b className="text-sm">{b.name}</b><p className="mt-1 text-xs text-mute">Due {b.dueDate} · {b.autopay ? "Recurring" : "One-time"}</p></div><div className="flex items-center gap-3"><b className="text-sm">{money(b.amount)}</b>{done ? <Badge tone="sage">Paid in demo</Badge> : <Button onClick={() => { setPaidBills((v) => [...v, b.id]); setPoints((v) => v + Math.round(b.amount / 100)); flash(b.name + " marked paid in demo. " + Math.round(b.amount / 100) + " points added."); }}>Pay bill</Button>}</div></div>; })}</Card>
      <p className="mt-3 text-xs text-mute"><ShieldCheck className="mr-1 inline" size={13} />No UPI, bank or payment gateway is connected. Payment actions only update this demo.</p>
      <Card className="mt-4"><h3 className="font-semibold">Supported household categories</h3><div className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">{["Rent","Electricity","Water","Maintenance","Broadband","Gas"].map((x) => <div key={x} className="rounded-lg bg-sage-50 p-3"><Zap className="mb-2 text-sage-700" size={17} />{x}</div>)}</div></Card>
    </>;
  }

  function rewards() {
    return <><SectionTitle eyebrow="Everyday value" title="REVIO Rewards" description="Turn everyday payments and neighborhood experiences into points you can use across the REVIO ecosystem." />
      <Card className="mb-4 bg-ink text-paper"><p className="text-sm text-paper/70">Your available points</p><p className="mt-1 text-4xl font-semibold">{points.toLocaleString("en-IN")} <span className="text-base font-normal">pts</span></p><p className="mt-2 text-sm text-paper/70">Illustrative balance · demo points have no cash value</p></Card>
      <div className="grid gap-4 md:grid-cols-2"><Card><h3 className="font-semibold">Ways to earn</h3>{[["Pay household bills","Earn points on eligible bill payments"],["Shop neighborhood offers","Earn boosted points at partner merchants"],["Shop the marketplace","Earn on eligible partner purchases"],["Travel with REVIO","Earn on eligible hotel and flight bookings"]].map(([a,b]) => <div key={a} className="border-t border-line py-3"><b className="text-sm">{a}</b><p className="text-xs text-mute">{b}</p></div>)}</Card><Card><h3 className="font-semibold">Recent rewards activity</h3><div className="mt-3 space-y-3 text-sm"><p className="flex justify-between"><span>Welcome points</span><b>+10,000</b></p><p className="flex justify-between"><span>Bill payment demo</span><b>+{paidBills.reduce((sum,id) => sum + Math.round((profile.bills.find((b) => b.id === id)?.amount ?? 0) / 100),0)}</b></p><p className="flex justify-between"><span>Marketplace redemptions</span><b>−{redeemed.length * 1499}</b></p></div></Card></div>
      <h2 className="mb-3 mt-5 font-semibold">Redeem your points</h2><div className="grid gap-3 sm:grid-cols-3">{[{name:"₹100 partner voucher",cost:1000},{name:"₹250 dining voucher",cost:2500},{name:"₹500 lifestyle voucher",cost:5000}].map((v) => <Card key={v.name}><Gift className="mb-3 text-sage-700" /><b className="block text-sm">{v.name}</b><p className="my-2 text-xs text-mute">{v.cost.toLocaleString("en-IN")} points</p><Button disabled={points < v.cost || redeemed.includes(v.name)} onClick={() => {setPoints((p) => p-v.cost);setRedeemed((r) => [...r,v.name]);flash(v.name + " redeemed in demo.");}}>{redeemed.includes(v.name) ? "Redeemed" : "Redeem"}</Button></Card>)}</div>
    </>;
  }

  function neighborhood() {
    const filters = ["All","Coffee","Dining","Fitness","Beauty","Activities"];
    return <><SectionTitle eyebrow="Local discovery" title="Your neighborhood, rewarded" description="Discover places to eat, unwind, shop and stay active—with REVIO partner offers and rewards." />
      <div className="mb-4 flex flex-wrap gap-2"><div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3"><Search size={16} className="text-mute" /><input aria-label="Search neighborhood" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search places or areas…" className="w-full py-2 text-sm outline-none" /></div><span className="flex items-center gap-1 rounded-lg bg-sage-50 px-3 text-xs text-sage-700"><MapPin size={14} /> Bengaluru · demo location</span></div>
      <div className="mb-4 flex flex-wrap gap-2">{filters.map((f) => <button key={f} onClick={() => setMerchantFilter(f)} className={"rounded-full border px-3 py-1.5 text-xs " + (merchantFilter === f ? "border-ink bg-ink text-white" : "border-line bg-white")}>{f}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filteredMerchants.map((m) => <Card key={m.name}><div className="mb-3 flex items-center justify-between"><span className="rounded-lg bg-sage-50 p-3 text-sage-700"><Building2 /></span><Badge>{m.type}</Badge></div><h3 className="font-semibold">{m.name}</h3><p className="mt-1 text-xs text-mute">{m.area} · {m.tag}</p><p className="my-3 rounded-lg bg-sage-50 p-2 text-sm font-medium text-sage-700">{m.offer}</p><Button variant="ghost" onClick={() => setSavedMerchants((v) => v.includes(m.name) ? v.filter((x) => x !== m.name) : [...v,m.name])}>{savedMerchants.includes(m.name) ? <><Check size={14} /> Saved</> : "Save place"}</Button></Card>)}</div>
      <p className="mt-4 text-xs text-mute">Merchant names, offers and locations are illustrative demo listings—not live partner inventory.</p>
    </>;
  }

  function marketplace() {
    return <><SectionTitle eyebrow="Shop with rewards" title="REVIO Marketplace" description="A rewards-powered storefront where points can offset purchases from participating brands." />
      <div className="mb-4 grid grid-cols-2 gap-3"><Stat label="Your points" value={points.toLocaleString("en-IN")} /><Stat label="Redemptions" value={String(redeemed.length)} hint="Demo voucher redemptions" /></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{products.map((p) => <Card key={p.name}><div className="mb-4 flex h-28 items-center justify-center rounded-xl bg-sage-50"><ShoppingBag size={38} className="text-sage-700" /></div><Badge>{p.category}</Badge><h3 className="mt-2 font-semibold">{p.name}</h3><p className="mt-1 text-xs text-mute">{p.note}</p><div className="my-3 flex items-center justify-between"><b>{money(p.price)}</b><span className="text-xs text-sage-700">{p.points.toLocaleString("en-IN")} pts</span></div><Button disabled={points < p.points || redeemed.includes(p.name)} onClick={() => {setPoints((v) => v-p.points);setRedeemed((v) => [...v,p.name]);flash(p.name + " added to demo orders. No order was placed.");}}>{redeemed.includes(p.name) ? "Added in demo" : "Redeem points"}</Button></Card>)}</div>
      <p className="mt-4 text-xs text-mute">Products, prices and checkout are simulated. No merchant checkout or fulfilment is connected.</p>
    </>;
  }

  function wallet() {
    return <><SectionTitle eyebrow="Your money hub" title="REVIO Wallet" description="A unified view of your demo balance, rewards and recent activity. Future payment instruments will be added through regulated partners." />
      <div className="grid gap-3 sm:grid-cols-2"><Card className="bg-ink text-paper"><p className="text-sm text-paper/70">Available balance</p><p className="mt-2 text-3xl font-semibold">{money(profile.availableBalance)}</p><p className="mt-2 text-xs text-paper/60">Synthetic balance · not a bank account</p></Card><Card><p className="text-sm text-mute">REVIO points</p><p className="mt-2 text-3xl font-semibold">{points.toLocaleString("en-IN")}</p><p className="mt-2 text-xs text-mute">Rewards ledger · demo</p></Card></div>
      <Card className="mt-4"><h3 className="mb-3 font-semibold">Activity</h3>{[...profile.transactions.slice(0,5).map((t) => ({id:t.id,title:t.merchant,sub:t.category+" · "+t.date,amount:-t.amount})),...paidBills.map((id) => {const b=profile.bills.find((x)=>x.id===id)!;return {id,title:b.name,sub:"Bill payment · demo",amount:-b.amount};})].map((t) => <div key={t.id} className="flex items-center justify-between border-t border-line py-3 text-sm"><div className="flex items-center gap-3"><span className="rounded-full bg-sage-50 p-2"><ArrowUpRight size={15} className="text-sage-700" /></span><div><b>{t.title}</b><p className="text-xs text-mute">{t.sub}</p></div></div><b>−{money(Math.abs(t.amount))}</b></div>)}</Card>
      <div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => setModule("Payments")}><Plus size={15} /> Make a payment</Button><Button variant="ghost" onClick={() => setModule("Rewards")}>View rewards</Button></div>
    </>;
  }

  function travel() {
    return <><SectionTitle eyebrow="Travel with REVIO" title="Trips, stays & experiences" description="Discover flights and hotels, plan trip budgets and use eligible REVIO points on travel bookings." />
      <Card><h3 className="font-semibold">Plan a getaway</h3><label className="mt-4 block text-xs text-mute" htmlFor="destination">Where would you like to go?</label><div className="mt-1 flex flex-wrap gap-2"><input id="destination" value={trip} onChange={(e)=>{setTrip(e.target.value);setTravelSearched(false);}} className="min-w-[180px] flex-1 rounded-lg border border-line px-3 py-2 text-sm" placeholder="Destination" /><Button onClick={()=>setTravelSearched(true)}><Search size={15}/> Explore trips</Button></div>{travelSearched && <div className="mt-4 rounded-lg bg-sage-50 p-4"><b className="text-sm">A sample {trip || "destination"} itinerary is ready to explore.</b><p className="mt-1 text-xs text-mute">Illustrative trip cards and budgets will be connected to travel inventory in a later integration.</p></div>}</Card>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><Card><Plane className="mb-3 text-sage-700"/><h3 className="font-semibold">Flights</h3><p className="mt-1 text-sm text-mute">Compare routes, fares and points eligibility.</p><Badge tone="gray">Coming soon · partner integration</Badge></Card><Card><Hotel className="mb-3 text-sage-700"/><h3 className="font-semibold">Hotels & stays</h3><p className="mt-1 text-sm text-mute">Find stays and use rewards towards eligible bookings.</p><Badge tone="gray">Coming soon · partner integration</Badge></Card></div>
    </>;
  }

  function financialServices() {
    return <><SectionTitle eyebrow="Grow with REVIO" title="Financial services" description="A future partner-powered layer for investing, credit and money movement—with suitability, compliance and consent built into the experience." />
      <Card><div className="flex items-center justify-between"><div><h3 className="font-semibold">SIP growth planner</h3><p className="mt-1 text-xs text-mute">Illustrative calculator—not investment advice or a return promise.</p></div><Target className="text-sage-700"/></div><label htmlFor="sip" className="mt-5 block text-sm">Monthly investment amount: <b>{money(sip)}</b></label><input id="sip" type="range" min="500" max="20000" step="500" value={sip} onChange={(e)=>setSip(Number(e.target.value))} className="mt-3 w-full accent-sage-600"/><div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-lg bg-sage-50 p-3"><p className="text-xs text-mute">Annual contribution</p><b className="mt-1 block text-xl">{money(sip*12)}</b></div><div className="rounded-lg bg-sage-50 p-3"><p className="text-xs text-mute">5-year contributions</p><b className="mt-1 block text-xl">{money(sip*60)}</b></div></div></Card>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{[{icon:Landmark,title:"Investing",desc:"SIPs, mutual funds, ETFs and portfolio insights."},{icon:CreditCard,title:"Credit & loans",desc:"Eligible credit products through regulated partners."},{icon:Globe2,title:"FX & transfers",desc:"Multi-currency wallet and international transfers."},{icon:BadgePercent,title:"Personalised offers",desc:"Relevant financial products with clear disclosures."}].map(({icon:Icon,title,desc})=><Card key={title}><Icon className="mb-3 text-sage-700"/><h3 className="font-semibold">{title}</h3><p className="my-2 text-sm text-mute">{desc}</p><Badge tone="gray">Roadmap · partner-led</Badge></Card>)}</div>
    </>;
  }

  function profilePage() {
    return <><SectionTitle eyebrow="Your REVIO account" title="Profile & preferences" description="Manage your demo identity, consent preferences and automation settings." />
      <Card><div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 font-semibold text-sage-700">A</div><div><h3 className="font-semibold">Aarav Sharma</h3><p className="text-xs text-mute">Demo member · Bengaluru</p></div><Badge tone="amber">SYNTHETIC</Badge></div><div className="mt-4 border-t border-line pt-4 text-sm"><div className="flex justify-between py-2"><span className="text-mute">Account type</span><b>REVIO demo</b></div><div className="flex justify-between py-2"><span className="text-mute">Rewards tier</span><b>Explorer</b></div><div className="flex justify-between py-2"><span className="text-mute">Data connection</span><b>Sample data only</b></div></div></Card>
      <Card className="mt-4"><div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold">REVIO Autopilot</h3><p className="mt-1 text-xs text-mute">Preview of recurring reminders and suggested actions. No real actions are scheduled.</p></div><button role="switch" aria-checked={autopilot} onClick={()=>setAutopilot((v)=>!v)} className={"h-7 w-12 rounded-full p-1 transition "+(autopilot?"bg-sage-600":"bg-line")}><span className={"block h-5 w-5 rounded-full bg-white transition "+(autopilot?"translate-x-5":"")}/></button></div><p className="mt-3 text-xs text-mute">{autopilot ? "Autopilot preview enabled for this session." : "Autopilot preview is off."}</p></Card>
      <Card className="mt-4"><h3 className="font-semibold">Privacy & control</h3><p className="mt-2 text-sm text-mute">In a production release, users will control connected accounts, data permissions, AI memory, payment approvals and partner sharing from here.</p><div className="mt-3 flex items-center gap-2 text-xs text-sage-700"><ShieldCheck size={15}/> Explicit consent and payment approval are core product principles.</div></Card>
    </>;
  }

  const render = () => {
    switch (module) {
      case "Home": return home();
      case "Payments": return payments();
      case "Rewards": return rewards();
      case "Neighborhood": return neighborhood();
      case "Marketplace": return marketplace();
      case "AI Agent": return <><SectionTitle eyebrow="REVIO intelligence" title="Your AI financial agent" description="One conversational layer across payments, rewards, neighborhood discovery and your financial life."/><Chat profile={profile}/></>;
      case "Wallet": return wallet();
      case "Travel": return travel();
      case "Financial Services": return financialServices();
      case "Profile": return profilePage();
    }
  };

  return <div className="min-h-[calc(100vh-65px)] bg-paper">
    <div className="mx-auto flex max-w-[1440px] flex-col md:flex-row">
      <aside className="border-b border-line bg-white md:min-h-[calc(100vh-65px)] md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between px-4 py-3 md:block md:px-5 md:py-6"><div><p className="font-serif text-2xl tracking-tight">REVIO<span className="text-sage-600">.</span></p><p className="mt-0.5 text-[10px] uppercase tracking-[.18em] text-mute">Life, financially better</p></div><Badge tone="amber">DEMO</Badge></div>
        <nav aria-label="REVIO modules" className="flex gap-1 overflow-x-auto px-2 pb-3 md:block md:space-y-5 md:px-3">{navGroups.map((group)=><div key={group} className="shrink-0 md:shrink"><p className="hidden px-3 pb-1 text-[10px] font-semibold uppercase tracking-[.15em] text-mute md:block">{group}</p><div className="flex gap-1 md:block md:space-y-1">{NAV.filter((n)=>n.group===group).map(({name,icon:Icon})=><button key={name} onClick={()=>{setModule(name);setNotice("");}} aria-current={module===name?"page":undefined} className={"flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition md:w-full md:text-sm "+(module===name?"bg-sage-100 font-semibold text-sage-800":"text-mute hover:bg-sage-50 hover:text-ink")}><Icon size={16}/><span>{name}</span></button>)}</div></div>)}</nav>
        <div className="hidden border-t border-line p-4 md:block"><p className="flex items-center gap-2 text-xs text-mute"><ShieldCheck size={14}/> Secure-by-design vision</p><p className="mt-1 text-[10px] text-mute">All demo actions are simulated.</p></div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-7 md:py-8 lg:px-10">
        <div className="mb-5 flex items-center justify-between border-b border-line pb-3"><div className="flex items-center gap-2 text-xs text-mute"><span>REVIO</span><ChevronRight size={13}/><span className="font-medium text-ink">{module}</span></div><div className="flex items-center gap-2 text-xs text-mute"><span className="hidden sm:inline">{profileLoaded ? "Demo data ready" : "Loading demo data"}</span><span className="h-2 w-2 rounded-full bg-sage-500"/></div></div>
        {notice && <div role="status" className="mb-4 flex items-center justify-between rounded-lg border border-sage-200 bg-sage-50 px-3 py-2 text-sm text-sage-800">{notice}<button aria-label="Dismiss notice" onClick={()=>setNotice("")}>×</button></div>}
        {render()}
        <footer className="mt-10 border-t border-line pt-4 text-[11px] text-mute">REVIO investor demo · Synthetic profile and simulated actions · No real payments, investments, bookings or merchant orders are processed.</footer>
      </main>
    </div>
  </div>;
}
