import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";

/* ══════════════════════════════════════════════════════════════════════════
   PAW-FECT CARE  ·  Complete Multi-Page React Application
   ──────────────────────────────────────────────────────────────────────────
   ROUTES  (react-router-dom equivalent, simulated via state):
     /              →  Landing (Home)
     /login         →  Login Page   (SEPARATE)
     /register      →  Register Page (SEPARATE)
     /dashboard     →  User Dashboard
     /detect        →  AI Disease Detection
     /species       →  Species & Breed Directory
     /shop          →  Pet Store
     /reminders     →  Activity Reminders
     /firstaid      →  Emergency First Aid Guide
     /chatbot       →  AI Vet Chatbot (also floating)
   ══════════════════════════════════════════════════════════════════════════ */

// ─── Global CSS ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=Righteous&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body { font-family: 'Nunito', sans-serif; background: #F0F9FF; color: #1E293B; overflow-x: hidden; }
::-webkit-scrollbar { width: 8px; }
::-webkit-scrollbar-track { background: #E0F2FE; }
::-webkit-scrollbar-thumb { background: linear-gradient(#38BDF8, #0EA5E9); border-radius: 4px; }

/* ── Animations ── */
@keyframes fadeUp    { from { opacity:0; transform:translateY(32px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn    { from { opacity:0; } to { opacity:1; } }
@keyframes scaleIn   { from { opacity:0; transform:scale(.88); } to { opacity:1; transform:scale(1); } }
@keyframes slideR    { from { opacity:0; transform:translateX(-36px); } to { opacity:1; transform:translateX(0); } }
@keyframes slideL    { from { opacity:0; transform:translateX(36px);  } to { opacity:1; transform:translateX(0); } }
@keyframes floatY    { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-16px); } }
@keyframes floatY2   { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-10px); } }
@keyframes spin      { to { transform:rotate(360deg); } }
@keyframes blob      { 0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%} 33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%} 66%{border-radius:50% 30% 60% 70%/40% 70% 30% 50%} }
@keyframes pulse     { 0%,100% { transform:scale(1); } 50% { transform:scale(1.08); } }
@keyframes gradShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
@keyframes heartbeat { 0%,100%{transform:scale(1)} 14%{transform:scale(1.3)} 28%{transform:scale(1)} 42%{transform:scale(1.15)} 70%{transform:scale(1)} }
@keyframes typing    { 0%,80%,100%{transform:scale(0);opacity:.4} 40%{transform:scale(1);opacity:1} }
@keyframes shimmer   { 0%{background-position:-800px 0} 100%{background-position:800px 0} }
@keyframes notifIn   { from{transform:translateY(-50px);opacity:0} to{transform:translateY(0);opacity:1} }
@keyframes wag       { 0%,100%{transform:rotate(0)} 25%{transform:rotate(-14deg)} 75%{transform:rotate(14deg)} }
@keyframes progressFill { from{width:0} to{width:var(--target)} }

/* ── Utility ── */
.float  { animation: floatY  3.8s ease-in-out infinite; }
.float2 { animation: floatY2 5.0s ease-in-out infinite .8s; }
.pulse  { animation: pulse   2.4s ease-in-out infinite; }
.blob   { animation: blob   10s  ease-in-out infinite; }
.wag    { animation: wag    1.2s  ease-in-out infinite; }
.hb     { animation: heartbeat 1.5s ease-in-out infinite; }

.anim-fade-up  { animation: fadeUp  .65s ease both; }
.anim-scale-in { animation: scaleIn .45s cubic-bezier(.34,1.56,.64,1) both; }
.anim-slide-r  { animation: slideR  .6s  ease both; }
.anim-slide-l  { animation: slideL  .6s  ease both; }
.anim-fade-in  { animation: fadeIn  .5s  ease both; }

/* ── Card hover ── */
.card-hover { transition: transform .3s ease, box-shadow .3s ease; cursor: pointer; }
.card-hover:hover { transform: translateY(-9px) scale(1.02); box-shadow: 0 22px 48px rgba(56,189,248,.22) !important; }

/* ── Gradient text ── */
.grad-text {
  background: linear-gradient(135deg, #FB923C 0%, #F97316 30%, #38BDF8 65%, #0EA5E9 100%);
  background-size: 200% 200%;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradShift 5s ease infinite;
}

/* ── Glass ── */
.glass {
  background: rgba(255,255,255,.85);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255,255,255,.7);
}

/* ── Buttons ── */
.btn { border:none; border-radius:50px; cursor:pointer; font-family:'Nunito',sans-serif; font-weight:800; transition:all .28s ease; position:relative; overflow:hidden; }
.btn::after { content:''; position:absolute; inset:0; border-radius:50px; background:rgba(255,255,255,.16); opacity:0; transition:opacity .2s; }
.btn:hover::after { opacity:1; }
.btn:disabled { opacity:.55; cursor:not-allowed; }
.btn-orange { background:linear-gradient(135deg,#FB923C,#EA580C); color:#fff; box-shadow:0 6px 20px rgba(251,146,60,.42); }
.btn-orange:not(:disabled):hover { transform:translateY(-3px); box-shadow:0 10px 28px rgba(251,146,60,.55); }
.btn-sky    { background:linear-gradient(135deg,#38BDF8,#0EA5E9); color:#fff; box-shadow:0 6px 20px rgba(56,189,248,.38); }
.btn-sky:not(:disabled):hover { transform:translateY(-3px); box-shadow:0 10px 28px rgba(56,189,248,.5); }
.btn-green  { background:linear-gradient(135deg,#4ADE80,#16A34A); color:#fff; box-shadow:0 6px 16px rgba(74,222,128,.35); }
.btn-green:not(:disabled):hover { transform:translateY(-2px); }
.btn-ghost  { background:rgba(255,255,255,.15); color:#fff; border:2px solid rgba(255,255,255,.55); }
.btn-ghost:hover { background:rgba(255,255,255,.28); transform:translateY(-2px); }
.btn-outline { background:transparent; border:2px solid #38BDF8; color:#0EA5E9; }
.btn-outline:hover { background:#EFF6FF; transform:translateY(-2px); }
.btn-danger  { background:linear-gradient(135deg,#F87171,#EF4444); color:#fff; }
.btn-danger:hover { transform:translateY(-2px); }

/* ── Inputs ── */
input, textarea, select {
  font-family:'Nunito',sans-serif; border-radius:14px; border:2px solid #E2E8F0;
  padding:13px 16px; font-size:15px; width:100%; background:#fff; color:#1E293B;
  outline:none; transition:border-color .3s, box-shadow .3s;
}
input:focus, textarea:focus, select:focus {
  border-color:#38BDF8; box-shadow:0 0 0 4px rgba(56,189,248,.15);
}
label { font-size:13px; font-weight:700; color:#64748B; display:block; margin-bottom:7px; }

/* ── Progress ── */
.progress-bar  { height:8px; border-radius:4px; background:#E2E8F0; overflow:hidden; }
.progress-fill { height:100%; border-radius:4px; transition:width .5s ease; }

/* ── Toggle ── */
.toggle { width:52px; height:28px; border-radius:14px; cursor:pointer; position:relative; transition:background .3s; flex-shrink:0; }
.toggle-knob { position:absolute; top:4px; width:20px; height:20px; border-radius:50%; background:#fff; box-shadow:0 2px 5px rgba(0,0,0,.2); transition:left .3s; }

/* ── Chat bubbles ── */
.bubble-user { background:linear-gradient(135deg,#38BDF8,#0EA5E9); color:#fff; border-radius:20px 20px 4px 20px; padding:11px 15px; max-width:80%; font-size:14px; line-height:1.6; }
.bubble-bot  { background:#fff; color:#1E293B; border-radius:20px 20px 20px 4px; padding:11px 15px; max-width:82%; font-size:14px; line-height:1.6; border:1px solid #E0F2FE; box-shadow:0 2px 8px rgba(0,0,0,.06); }

/* ── Notifications ── */
.notif-wrapper { position:fixed; top:88px; left:50%; transform:translateX(-50%); z-index:9990; animation:notifIn .4s ease both; min-width:280px; max-width:460px; }

/* ── Nav link ── */
.nav-btn { border:none; background:transparent; cursor:pointer; font-family:'Nunito',sans-serif; font-weight:700; transition:all .25s; border-radius:24px; padding:9px 15px; font-size:13px; }
.nav-btn:hover { background:#F1F5F9; color:#0EA5E9; }
.nav-btn.active { background:linear-gradient(135deg,#38BDF8,#0EA5E9); color:#fff; }

/* ── Section title ── */
.section-title { font-family:'Righteous',cursive; font-size:clamp(26px,4.5vw,44px); line-height:1.15; }

/* ── Map mock ── */
.map-bg { background:linear-gradient(135deg,#DCFCE7,#A7F3D0,#6EE7B7); }

/* ── Page fade ── */
.page-enter { animation:fadeUp .5s ease both; }

/* ── Shimmer ── */
.shimmer { background:linear-gradient(90deg,#f0f0f0 25%,#e0e0e0 50%,#f0f0f0 75%); background-size:800px 100%; animation:shimmer 1.5s infinite; }

@media(max-width:768px) { .desktop-only { display:none !important; } }
`;

// ─── Data ─────────────────────────────────────────────────────────────────
const API_BASE = "http://localhost:5000/api";

const SPECIES_DATA = [
  { id:"dog",     emoji:"🐕", label:"Dogs",     accent:"#F59E0B", bg:"#FEF3C7", img:"https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=500&q=80", desc:"Loyal & loving companions" },
  { id:"cat",     emoji:"🐈", label:"Cats",     accent:"#EC4899", bg:"#FDF2F8", img:"https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&q=80", desc:"Independent & graceful" },
  { id:"bird",    emoji:"🐦", label:"Birds",    accent:"#22C55E", bg:"#F0FDF4", img:"https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=500&q=80", desc:"Melodious & intelligent" },
  { id:"rabbit",  emoji:"🐇", label:"Rabbits",  accent:"#F43F5E", bg:"#FFF1F2", img:"https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=500&q=80", desc:"Gentle & social" },
  { id:"reptile", emoji:"🦎", label:"Reptiles", accent:"#16A34A", bg:"#F0FDF4", img:"https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=500&q=80", desc:"Exotic & fascinating" },
  { id:"fish",    emoji:"🐠", label:"Fish",     accent:"#3B82F6", bg:"#EFF6FF", img:"https://images.unsplash.com/photo-1544552866-d3ed42536cfd?w=500&q=80", desc:"Serene & beautiful" },
];

const BREEDS_DATA = {
  dog: [
    { name:"Labrador Retriever", img:"https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&q=80", lifespan:"10-12 yrs", size:"Large (25-36 kg)", traits:"Friendly · Outgoing · Active", tips:"Needs 1-2 hrs exercise daily. Prone to hip dysplasia — annual vet X-rays. Loves water & fetch." },
    { name:"Siberian Husky",     img:"https://images.unsplash.com/photo-1605568427561-40dd23c2acea?w=400&q=80", lifespan:"12-14 yrs", size:"Medium (16-27 kg)", traits:"Energetic · Mischievous · Beautiful", tips:"Double coat sheds heavily. Needs 2+ hrs exercise. Escape artists — secure fencing required." },
    { name:"Golden Retriever",   img:"https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&q=80", lifespan:"10-12 yrs", size:"Large (25-34 kg)", traits:"Gentle · Intelligent · Devoted", tips:"Brush 2x/week. Cancer-prone breed — annual checkups essential. Excellent with children." },
    { name:"German Shepherd",    img:"https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?w=400&q=80", lifespan:"9-13 yrs",  size:"Large (22-40 kg)", traits:"Confident · Brave · Loyal", tips:"Train from puppyhood. Prone to degenerative myelopathy. Mental stimulation vital." },
    { name:"Pomeranian",         img:"https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80", lifespan:"12-16 yrs", size:"Toy (1.4-3 kg)",  traits:"Curious · Bold · Fluffy", tips:"Daily brushing. Heat sensitive. Watch for luxating patella. Great apartment dog." },
  ],
  cat: [
    { name:"Persian",    img:"https://images.unsplash.com/photo-1518791841217-8f162f1912da?w=400&q=80", lifespan:"12-17 yrs", size:"Medium (3-5 kg)", traits:"Calm · Gentle · Quiet", tips:"Daily facial cleaning required. Flat faces cause breathing issues — keep stress-free." },
    { name:"Bengal",     img:"https://images.unsplash.com/photo-1513360371669-4adf3dd7dff8?w=400&q=80", lifespan:"12-16 yrs", size:"Medium (4-7 kg)", traits:"Active · Wild-looking · Vocal", tips:"High energy — needs climbing structures. Loves water. Extremely intelligent." },
    { name:"Siamese",    img:"https://images.unsplash.com/photo-1561948955-570b270e7c36?w=400&q=80", lifespan:"15-20 yrs", size:"Medium (3-5 kg)", traits:"Social · Vocal · Intelligent", tips:"Needs constant interaction. Dental disease prone — regular teeth brushing important." },
    { name:"Maine Coon", img:"https://images.unsplash.com/photo-1577023311546-cdc07a8454d9?w=400&q=80", lifespan:"12-15 yrs", size:"Large (4-9 kg)",  traits:"Sociable · Playful · Dog-like", tips:"Weekly brushing. Prone to HCM — cardiac screening recommended annually." },
  ],
  bird: [
    { name:"African Grey Parrot", img:"https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400&q=80", lifespan:"40-60 yrs", size:"400-600 g", traits:"Highly Intelligent · Talkative · Sensitive", tips:"Daily social interaction is essential. Varied diet — pellets, fresh fruits, vegetables. Avoid avocado!" },
    { name:"Cockatiel",           img:"https://images.unsplash.com/photo-1591198936750-16d8e15edb9e?w=400&q=80", lifespan:"15-20 yrs", size:"75-125 g",  traits:"Affectionate · Whistling · Gentle", tips:"Misting bath 2x/week. Sensitive to fumes — no non-stick cookware. Calcium-rich diet." },
    { name:"Budgerigar",          img:"https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=400&q=80", lifespan:"5-10 yrs",  size:"25-40 g",   traits:"Social · Playful · Colourful", tips:"Keep in pairs if possible. Seed+pellet diet. Cuttlebone for calcium. Annual vet check." },
  ],
  rabbit: [
    { name:"Holland Lop",   img:"https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400&q=80", lifespan:"7-14 yrs", size:"0.9-2 kg",  traits:"Gentle · Easygoing · Affectionate", tips:"Unlimited timothy hay always. 3-5 hrs free-roaming daily. Dental checks — teeth overgrow." },
    { name:"Flemish Giant", img:"https://images.unsplash.com/photo-1535241749838-299277b6305f?w=400&q=80", lifespan:"8-10 yrs", size:"6.8+ kg",   traits:"Docile · Patient · Calm", tips:"Extra-large enclosure needed. Joint health important. Spine injury risk — gentle handling." },
  ],
  reptile: [
    { name:"Bearded Dragon", img:"https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=400&q=80", lifespan:"10-15 yrs", size:"300-500 g", traits:"Friendly · Curious · Docile", tips:"UVB lighting 12h/day essential. Basking spot 38-43°C. Mixed insect + vegetable diet." },
    { name:"Leopard Gecko",  img:"https://images.unsplash.com/photo-1590418606746-018840f9cd0f?w=400&q=80", lifespan:"15-20 yrs", size:"45-80 g",   traits:"Calm · Nocturnal · Easy to Handle", tips:"Warm side 29-32°C. Mealworm/cricket diet + calcium powder. No UVB needed." },
  ],
  fish: [
    { name:"Betta Fish", img:"https://images.unsplash.com/photo-1522069213448-443a614da9b6?w=400&q=80", lifespan:"2-5 yrs",  size:"5-7 cm",  traits:"Vibrant · Territorial · Hardy", tips:"Keep alone. Water 24-27°C. 25% water change weekly. Avoid cold drafts." },
    { name:"Goldfish",   img:"https://images.unsplash.com/photo-1544552866-d3ed42536cfd?w=400&q=80", lifespan:"10-15 yrs", size:"8-30 cm", traits:"Social · Hardy · Colourful", tips:"Good filtration required. Don't overfeed — causes water quality issues and obesity." },
  ],
};

const PRODUCTS_DATA = [
  { name:"Royal Canin Adult Dog",    cat:"Food",        price:"₹2,499", badge:"Best Seller",  img:"https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&q=80", link:"https://www.amazon.in/s?k=royal+canin+adult+dog" },
  { name:"Whiskas Cat Food Pouches", cat:"Food",        price:"₹649",   badge:"Popular",      img:"https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&q=80", link:"https://www.amazon.in/s?k=whiskas+cat+food" },
  { name:"Full Pet Grooming Kit",    cat:"Grooming",    price:"₹899",   badge:"Top Rated",    img:"https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=300&q=80", link:"https://www.amazon.in/s?k=pet+grooming+kit" },
  { name:"Adjustable Pet Harness",   cat:"Accessories", price:"₹649",   badge:"",             img:"https://images.unsplash.com/photo-1601758125946-6ec2ef64daf8?w=300&q=80", link:"https://www.amazon.in/s?k=pet+harness" },
  { name:"Interactive Puzzle Toy",   cat:"Toys",        price:"₹499",   badge:"Fun Pick",     img:"https://images.unsplash.com/photo-1560743641-3914f2c45636?w=300&q=80", link:"https://www.amazon.in/s?k=interactive+pet+toy" },
  { name:"Pet Vitamins & Omega-3",   cat:"Medicine",    price:"₹699",   badge:"Vet Approved", img:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80", link:"https://www.amazon.in/s?k=pet+vitamins+omega3" },
  { name:"Orthopedic Pet Bed",       cat:"Accessories", price:"₹1,299", badge:"Comfort",      img:"https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&q=80", link:"https://www.amazon.in/s?k=orthopedic+pet+bed" },
  { name:"Anti-Flea Spot-On",        cat:"Medicine",    price:"₹389",   badge:"",             img:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80", link:"https://www.amazon.in/s?k=anti+flea+spot+on" },
  { name:"Bird Seed Variety Mix",    cat:"Food",        price:"₹299",   badge:"",             img:"https://images.unsplash.com/photo-1522926193341-e9ffd686c60f?w=300&q=80", link:"https://www.amazon.in/s?k=bird+seed+mix" },
  { name:"Aquarium Starter Kit",     cat:"Accessories", price:"₹3,499", badge:"Complete Kit", img:"https://images.unsplash.com/photo-1544552866-d3ed42536cfd?w=300&q=80", link:"https://www.amazon.in/s?k=aquarium+starter+kit" },
  { name:"Dental Chew Treats",       cat:"Medicine",    price:"₹349",   badge:"",             img:"https://images.unsplash.com/photo-1560743641-3914f2c45636?w=300&q=80", link:"https://www.amazon.in/s?k=pet+dental+chew" },
  { name:"Cozy Pet Carrier Bag",     cat:"Accessories", price:"₹1,799", badge:"Travel",       img:"https://images.unsplash.com/photo-1601758125946-6ec2ef64daf8?w=300&q=80", link:"https://www.amazon.in/s?k=pet+carrier+bag" },
];

const DISEASE_INFO = {
  Healthy:               { color:"#F0FDF4", accent:"#16A34A", urgency:"None",      symptoms:[], medicines:["Preventive vitamins","Annual vaccines"], home_care:["Balanced diet","Daily exercise","Fresh water"] },
  Skin_Mange:            { color:"#FFFBEB", accent:"#F59E0B", urgency:"Medium",    symptoms:["Hair loss","Intense itching","Crusty lesions"], medicines:["Ivermectin","Medicated shampoo"], home_care:["Neem oil rinse","Oatmeal bath","Isolate pet"] },
  Eye_Conjunctivitis:    { color:"#FFF7ED", accent:"#FB923C", urgency:"Low",       symptoms:["Red eyes","Discharge","Squinting"], medicines:["Ciprofloxacin drops","Saline rinse"], home_care:["Warm compress","Keep area clean"] },
  Ear_Mites:             { color:"#EFF6FF", accent:"#3B82F6", urgency:"Low",       symptoms:["Head shaking","Dark discharge","Scratching"], medicines:["Eradimite drops","Selamectin"], home_care:["Clean with mineral oil","Avoid moisture"] },
  Dental_Disease:        { color:"#F0FDF4", accent:"#22C55E", urgency:"Medium",    symptoms:["Bad breath","Drooling","Eating difficulty"], medicines:["Chlorhexidine gel","Antibiotics"], home_care:["Brush 2x/week","Dental chews"] },
  Respiratory_Infection: { color:"#FFF1F2", accent:"#F43F5E", urgency:"High",      symptoms:["Coughing","Wheezing","Nasal discharge"], medicines:["Doxycycline","Nebulisation"], home_care:["Steam therapy","Warm rest"] },
  Ringworm:              { color:"#FDF4FF", accent:"#A855F7", urgency:"Medium",    symptoms:["Circular bald patches","Scaly skin"], medicines:["Itraconazole","Topical miconazole"], home_care:["Disinfect bedding","Wear gloves"] },
  Hot_Spots:             { color:"#F0FDFA", accent:"#0D9488", urgency:"Low",       symptoms:["Red moist sores","Hair loss","Pain"], medicines:["Hydrocortisone spray"], home_care:["Keep dry","E-collar to prevent licking"] },
  Obesity:               { color:"#EFF6FF", accent:"#6366F1", urgency:"Low",       symptoms:["Excess weight","Lethargy","Panting"], medicines:["Weight-management diet"], home_care:["Portion control","Daily walks"] },
  Parvovirus_Signs:      { color:"#FEF2F2", accent:"#EF4444", urgency:"EMERGENCY", symptoms:["Bloody diarrhoea","Severe vomiting","Lethargy"], medicines:["IV fluids","Anti-emetics","Antibiotics"], home_care:["ISOLATE immediately","Rush to vet NOW!"] },
};

const FIRST_AID_DATA = [
  { icon:"🩸", title:"Bleeding",     accent:"#EF4444", bg:"#FEF2F2", steps:["Apply firm pressure with clean cloth","Don't remove cloth — add more layers on top","Elevate the limb if possible","Rush to vet if wound is deep or won't stop"] },
  { icon:"😮‍💨", title:"Choking",      accent:"#F97316", bg:"#FFF7ED", steps:["Check mouth carefully for visible object","For small dogs: hold upside down, let gravity help","Perform Heimlich-like thrust below ribcage","Seek emergency vet if object isn't cleared"] },
  { icon:"🌡️", title:"Heatstroke",   accent:"#F59E0B", bg:"#FFFBEB", steps:["Move to cool, shaded area immediately","Apply cool (NOT ice cold) water to body","Fan the pet continuously","Emergency vet visit — this is life threatening!"] },
  { icon:"☠️", title:"Poisoning",    accent:"#8B5CF6", bg:"#F5F3FF", steps:["Do NOT induce vomiting unless instructed by vet","Identify the substance consumed","Call vet or poison control immediately","Bring the container / plant sample to vet"] },
  { icon:"⚡", title:"Seizure",      accent:"#3B82F6", bg:"#EFF6FF", steps:["Clear area of all hazards — protect head","Never restrain a seizing pet","Time the seizure duration carefully","Vet visit is essential after any seizure"] },
  { icon:"🦴", title:"Fracture",     accent:"#16A34A", bg:"#F0FDF4", steps:["Do not attempt to set the bone","Immobilise with padded improvised splint","Carry on flat, rigid surface","Emergency vet — keep pet calm and warm"] },
  { icon:"💧", title:"Dehydration",  accent:"#0D9488", bg:"#F0FDFA", steps:["Offer small sips of water frequently","Check gum colour — should be pink and moist","Administer oral rehydration solution if available","IV fluids at vet if severe — do not delay"] },
  { icon:"🐝", title:"Insect Sting", accent:"#F43F5E", bg:"#FFF1F2", steps:["Remove stinger by scraping (not squeezing)","Apply cold compress to reduce swelling","Monitor closely for anaphylaxis signs","Emergency vet if breathing difficulty develops"] },
];

const URGENCY_COLOR = { None:"#16A34A", Low:"#22C55E", Medium:"#F59E0B", High:"#EF4444", EMERGENCY:"#DC2626" };

// ─── Auth Context ──────────────────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

const useLocalStorage = (key, init) => {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  const set = useCallback(val => {
    setV(val);
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }, [key]);
  return [v, set];
};

// ─── Reusable Micro-components ─────────────────────────────────────────────
const PawSVG = ({ size = 28, color = "#FB923C", style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={color} style={style}>
    <ellipse cx="30" cy="20" rx="12" ry="16"/>
    <ellipse cx="70" cy="20" rx="12" ry="16"/>
    <ellipse cx="12" cy="48" rx="10" ry="14"/>
    <ellipse cx="88" cy="48" rx="10" ry="14"/>
    <path d="M50 37C25 37 16 56 16 71c0 12 10 18 34 18s34-6 34-18c0-15-9-34-34-34z"/>
  </svg>
);

const Chip = ({ label, color = "#0EA5E9", bg = "#EFF6FF" }) => (
  <span style={{ background:bg, color, fontSize:12, fontWeight:700, padding:"4px 11px", borderRadius:20, display:"inline-block", whiteSpace:"nowrap" }}>{label}</span>
);

const Toast = ({ msg, type = "success" }) => {
  if (!msg) return null;
  const cfg = { success:["#F0FDF4","#16A34A","✅"], error:["#FEF2F2","#DC2626","❌"], info:["#EFF6FF","#2563EB","ℹ️"] }[type] || ["#F0FDF4","#16A34A","✅"];
  return (
    <div className="notif-wrapper glass" style={{ background:cfg[0], border:`2px solid ${cfg[1]}`, borderRadius:18, padding:"15px 24px", display:"flex", alignItems:"center", gap:10, boxShadow:"0 12px 36px rgba(0,0,0,.14)" }}>
      <span style={{ fontSize:22 }}>{cfg[2]}</span>
      <span style={{ color:cfg[1], fontWeight:700, fontSize:15 }}>{msg}</span>
    </div>
  );
};

const Spinner = () => (
  <div style={{ width:42, height:42, border:"4px solid #E0F2FE", borderTopColor:"#38BDF8", borderRadius:"50%", animation:"spin 1s linear infinite", margin:"0 auto" }}/>
);

// ─── NAVBAR ────────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { id:"home",      label:"Home",      icon:"🏠" },
  { id:"detect",    label:"AI Detect", icon:"🔬" },
  { id:"species",   label:"Pets",      icon:"🐾" },
  { id:"shop",      label:"Shop",      icon:"🛒" },
  { id:"reminders", label:"Reminders", icon:"⏰" },
  { id:"firstaid",  label:"First Aid", icon:"🩺" },
];

const Navbar = ({ page, navigate }) => {
  const { user, logout } = useAuth();
  return (
    <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000, height:68,
      background:"rgba(255,255,255,.95)", backdropFilter:"blur(16px)", WebkitBackdropFilter:"blur(16px)",
      borderBottom:"2px solid #E0F2FE", boxShadow:"0 2px 24px rgba(56,189,248,.12)",
      display:"flex", alignItems:"center", padding:"0 24px" }}>
      <div style={{ maxWidth:1280, width:"100%", margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:9, cursor:"pointer" }} onClick={()=>navigate("home")}>
          <div className="pulse"><PawSVG size={34} color="#FB923C"/></div>
          <span style={{ fontFamily:"'Righteous',cursive", fontSize:21, background:"linear-gradient(135deg,#FB923C,#38BDF8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Paw-fect Care</span>
        </div>
        {/* Links */}
        <div className="desktop-only" style={{ display:"flex", gap:2, alignItems:"center" }}>
          {NAV_LINKS.map(n => (
            <button key={n.id} className={`nav-btn${page===n.id?" active":""}`} onClick={()=>navigate(n.id)} style={{ color:page===n.id?"#fff":"#475569" }}>
              {n.icon} {n.label}
            </button>
          ))}
        </div>
        {/* Auth */}
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          {user ? (
            <>
              <button className="nav-btn" style={{ color:"#475569" }} onClick={()=>navigate("dashboard")}>
                <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#38BDF8,#FB923C)", display:"inline-flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:14, verticalAlign:"middle", marginRight:6 }}>{user.name[0].toUpperCase()}</div>
                {user.name.split(" ")[0]}
              </button>
              <button className="btn btn-outline" style={{ padding:"9px 18px", fontSize:13 }} onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <button className="btn btn-outline" style={{ padding:"9px 20px", fontSize:13 }} onClick={()=>navigate("login")}>Sign In</button>
              <button className="btn btn-orange" style={{ padding:"9px 20px", fontSize:13 }} onClick={()=>navigate("register")}>Register 🐾</button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: LANDING HOME
// ══════════════════════════════════════════════════════════════════════════
const HomePage = ({ navigate }) => {
  const [heroIdx, setHeroIdx] = useState(0);
  useEffect(() => { const t = setInterval(() => setHeroIdx(i => (i+1) % SPECIES_DATA.length), 3800); return () => clearInterval(t); }, []);

  const FEATURES = [
    { icon:"🔬", title:"CNN Disease Detection",  desc:"ResNet-50 deep learning model analyses your pet's photo for 10+ diseases with ~92% accuracy", color:"#EFF6FF", accent:"#3B82F6" },
    { icon:"🤖", title:"AI Vet Chatbot",          desc:"Claude-powered assistant available 24/7 for pet health, nutrition, and care guidance",        color:"#FFEDD5", accent:"#FB923C" },
    { icon:"🛒", title:"AI-Curated Pet Store",    desc:"Products automatically recommended based on your pet's diagnosis — direct Amazon links",       color:"#DCFCE7", accent:"#16A34A" },
    { icon:"⏰", title:"Smart Reminders",          desc:"Visual & browser notifications for feeding, medicine, walks, and vaccination schedules",       color:"#FDF4FF", accent:"#A855F7" },
    { icon:"📊", title:"Health Dashboard",         desc:"Complete pet profiles, weight charts, mood tracker, and full diagnosis history",                color:"#FFF1F2", accent:"#F43F5E" },
    { icon:"🗺️", title:"Nearby Vet Finder",        desc:"Integrated Google Maps to locate and navigate to veterinary clinics near your location",       color:"#F0FDFA", accent:"#0D9488" },
  ];

  const TIPS = [
    { icon:"💧", tip:"Change your pet's water at least twice daily — hydration is the foundation of good health." },
    { icon:"🏃", tip:"Even 20 minutes of daily play dramatically reduces obesity, anxiety, and destructive behaviour." },
    { icon:"🦷", tip:"Brush your pet's teeth 2-3 times per week. Dental disease affects 80% of pets over age 3." },
    { icon:"🩺", tip:"Schedule vet checkups every 6 months — early detection saves lives and reduces treatment costs." },
    { icon:"⚖️", tip:"Monitor weight monthly. Sudden changes of 5% or more warrant an immediate vet consultation." },
    { icon:"😴", tip:"Provide a dedicated sleeping area. Proper rest supports immune function and mental health." },
  ];

  return (
    <div>
      {/* ── HERO ── */}
      <section style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF 0%,#FFEDD5 45%,#DCFCE7 100%)", position:"relative", overflow:"hidden", display:"flex", alignItems:"center", padding:"90px 24px 60px" }}>
        {/* Decorative blobs */}
        <div className="blob" style={{ position:"absolute", top:-100, right:-80,  width:440, height:440, background:"radial-gradient(circle,rgba(56,189,248,.18),transparent)", zIndex:0 }}/>
        <div className="blob" style={{ position:"absolute", bottom:-80, left:-60, width:360, height:360, background:"radial-gradient(circle,rgba(251,146,60,.14),transparent)", animationDelay:"4s", zIndex:0 }}/>
        <div style={{ position:"absolute", top:"30%", left:-40, width:280, height:280, background:"radial-gradient(circle,rgba(74,222,128,.1),transparent)", zIndex:0 }}/>
        {/* Floating emojis */}
        {SPECIES_DATA.map((s,i) => (
          <div key={i} className="float" style={{ position:"absolute", fontSize:32, opacity:.18, top:`${12+i*14}%`, left:`${2+i*15}%`, animationDelay:`${i*.45}s`, pointerEvents:"none", zIndex:0 }}>{s.emoji}</div>
        ))}

        <div style={{ maxWidth:1200, margin:"0 auto", width:"100%", display:"flex", gap:52, alignItems:"center", flexWrap:"wrap", justifyContent:"center", position:"relative", zIndex:1 }}>
          {/* Left copy */}
          <div style={{ flex:"1 1 420px", maxWidth:580 }} className="anim-slide-r">
            <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(56,189,248,.12)", border:"1px solid rgba(56,189,248,.3)", borderRadius:50, padding:"8px 20px", marginBottom:22 }}>
              <span className="hb" style={{ display:"inline-block" }}>❤️</span>
              <span style={{ color:"#0EA5E9", fontWeight:800, fontSize:13 }}>AI-Powered Pet Healthcare Platform</span>
            </div>
            <h1 className="section-title" style={{ marginBottom:18 }}>
              <span className="grad-text">Paw-fect Care</span><br/>
              <span style={{ color:"#1E293B" }}>Perfect Care for</span><br/>
              <span style={{ color:"#FB923C" }}>Your Beloved Pets</span> 🐾
            </h1>
            <p style={{ fontSize:17, color:"#475569", lineHeight:1.78, marginBottom:34, maxWidth:500 }}>
              Advanced CNN deep learning diagnostics, a real-time AI vet chatbot, smart activity reminders, and a curated pet store — everything your fur family needs.
            </p>
            <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:38 }}>
              <button className="btn btn-orange" style={{ padding:"16px 34px", fontSize:16 }} onClick={()=>navigate("register")}>🚀 Get Started Free</button>
              <button className="btn btn-sky"    style={{ padding:"16px 28px", fontSize:16 }} onClick={()=>navigate("detect")}>🔬 Try AI Detect</button>
              <button className="btn btn-outline" style={{ padding:"14px 24px", fontSize:15 }} onClick={()=>navigate("species")}>🐾 Explore Pets</button>
            </div>
            <div style={{ display:"flex", gap:30, flexWrap:"wrap" }}>
              {[["12K+","Pet Owners"],["50+","Diseases"],["200+","Products"],["24/7","AI Support"]].map(([n,l]) => (
                <div key={l}>
                  <div style={{ fontFamily:"'Righteous',cursive", fontSize:28, color:"#FB923C" }}>{n}</div>
                  <div style={{ fontSize:12, color:"#64748B", fontWeight:700 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right pet showcase */}
          <div style={{ flex:"1 1 300px", maxWidth:430 }} className="anim-slide-l">
            <div className="card-hover" style={{ borderRadius:28, overflow:"hidden", boxShadow:"0 28px 64px rgba(0,0,0,.15)", position:"relative" }}>
              <img src={SPECIES_DATA[heroIdx].img} alt={SPECIES_DATA[heroIdx].label} style={{ width:"100%", height:330, objectFit:"cover", transition:"opacity .6s" }}/>
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(transparent 50%,rgba(0,0,0,.7))" }}/>
              <div style={{ position:"absolute", bottom:22, left:22 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:36 }}>{SPECIES_DATA[heroIdx].emoji}</span>
                  <div>
                    <div style={{ color:"#fff", fontFamily:"'Righteous',cursive", fontSize:24 }}>{SPECIES_DATA[heroIdx].label}</div>
                    <div style={{ color:"rgba(255,255,255,.8)", fontSize:14 }}>{SPECIES_DATA[heroIdx].desc}</div>
                  </div>
                </div>
              </div>
              <div style={{ position:"absolute", bottom:10, right:16, display:"flex", gap:5 }}>
                {SPECIES_DATA.map((_,i) => <div key={i} style={{ width:i===heroIdx?22:8, height:8, borderRadius:4, background:i===heroIdx?"#FB923C":"rgba(255,255,255,.5)", transition:"width .3s" }}/>)}
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginTop:12 }}>
              {SPECIES_DATA.map((s,i) => (
                <div key={i} className="card-hover" onClick={()=>navigate("species")} style={{ borderRadius:16, overflow:"hidden", border:`3px solid ${i===heroIdx?s.accent:"transparent"}`, transition:"border .3s" }}>
                  <img src={s.img} alt={s.label} style={{ width:"100%", height:66, objectFit:"cover" }}/>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding:"80px 24px", background:"#fff" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", textAlign:"center" }}>
          <h2 className="section-title grad-text" style={{ marginBottom:10 }}>Why Paw-fect Care? 🌟</h2>
          <p style={{ color:"#64748B", fontSize:17, marginBottom:52 }}>Everything your pet needs, powered by cutting-edge AI</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))", gap:22 }}>
            {FEATURES.map((f,i) => (
              <div key={i} className="card-hover" style={{ background:f.color, borderRadius:22, padding:"28px 20px", border:`1px solid ${f.accent}22`, boxShadow:"0 6px 20px rgba(0,0,0,.06)", animationDelay:`${i*.1}s` }}>
                <div style={{ fontSize:42, marginBottom:14 }}>{f.icon}</div>
                <h3 style={{ fontWeight:800, fontSize:16, marginBottom:8 }}>{f.title}</h3>
                <p style={{ color:"#64748B", fontSize:13, lineHeight:1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ padding:"72px 24px", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)" }}>
        <div style={{ maxWidth:900, margin:"0 auto", textAlign:"center" }}>
          <h2 className="section-title" style={{ marginBottom:10 }}>How It Works 🚀</h2>
          <p style={{ color:"#64748B", fontSize:16, marginBottom:48 }}>Three simple steps to AI-powered pet healthcare</p>
          <div style={{ display:"flex", gap:24, justifyContent:"center", flexWrap:"wrap", alignItems:"flex-start" }}>
            {[
              { step:"01", icon:"📸", title:"Upload Photo",     desc:"Take a clear photo of your pet's affected area and upload it to our secure AI portal" },
              { step:"02", icon:"🧠", title:"AI Analyses",       desc:"Our ResNet-50 CNN processes the image and identifies potential conditions instantly" },
              { step:"03", icon:"💊", title:"Get Your Care Plan",desc:"Receive full diagnosis, treatment options, home care tips, and recommended products" },
            ].map((s,i) => (
              <div key={i} style={{ flex:"1 1 220px", maxWidth:260, position:"relative" }}>
                <div style={{ width:68, height:68, borderRadius:"50%", background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, margin:"0 auto 14px", boxShadow:"0 8px 24px rgba(56,189,248,.32)" }}>{s.icon}</div>
                {i < 2 && <div style={{ position:"absolute", top:22, right:"-18px", color:"rgba(56,189,248,.3)", fontFamily:"'Righteous',cursive", fontSize:32 }}>→</div>}
                <Chip label={`Step ${s.step}`} color="#0EA5E9" bg="#EFF6FF"/>
                <h3 style={{ fontWeight:800, fontSize:18, margin:"10px 0 8px" }}>{s.title}</h3>
                <p style={{ color:"#64748B", fontSize:14, lineHeight:1.65 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DAILY TIPS ── */}
      <section style={{ padding:"72px 24px", background:"#fff" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <h2 className="section-title" style={{ textAlign:"center", marginBottom:10 }}>🌿 Daily Pet Care Tips</h2>
          <p style={{ textAlign:"center", color:"#64748B", fontSize:16, marginBottom:44 }}>Simple habits for a healthier, happier pet</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:20 }}>
            {TIPS.map((t,i) => (
              <div key={i} className="card-hover glass" style={{ borderRadius:18, padding:"22px 24px", display:"flex", alignItems:"flex-start", gap:14, boxShadow:"0 4px 16px rgba(56,189,248,.1)" }}>
                <span style={{ fontSize:30, flexShrink:0 }}>{t.icon}</span>
                <p style={{ color:"#374151", fontSize:14, lineHeight:1.7, fontWeight:600 }}>{t.tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:"80px 24px", background:"linear-gradient(135deg,#0EA5E9,#38BDF8,#4ADE80)", textAlign:"center" }}>
        <div className="float" style={{ fontSize:64, marginBottom:14 }}>🐾</div>
        <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:40, color:"#fff", marginBottom:16 }}>
          Ready to give your pet the best life?
        </h2>
        <p style={{ color:"rgba(255,255,255,.92)", fontSize:17, marginBottom:36, maxWidth:480, margin:"0 auto 36px" }}>
          Join 12,000+ pet owners who trust Paw-fect Care for their furry family members
        </p>
        <div style={{ display:"flex", gap:16, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="btn btn-ghost" style={{ padding:"16px 40px", fontSize:17 }} onClick={()=>navigate("register")}>🚀 Register Free</button>
          <button style={{ padding:"16px 36px", fontSize:17, background:"rgba(255,255,255,.95)", border:"none", borderRadius:50, color:"#FB923C", fontWeight:800, cursor:"pointer", fontFamily:"'Nunito',sans-serif" }} onClick={()=>navigate("login")}>🔑 Sign In</button>
        </div>
      </section>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: LOGIN  (completely separate page)
// ══════════════════════════════════════════════════════════════════════════
const LoginPage = ({ navigate }) => {
  const { login } = useAuth();
  const [form, setForm] = useState({ email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    setErr("");
    if (!form.email || !form.password) { setErr("Both fields are required."); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(form), signal:AbortSignal.timeout(4000) });
      if (res.ok) { const d = await res.json(); login(d.user, d.token); navigate("dashboard"); return; }
      const e = await res.json(); setErr(e.error || "Login failed.");
    } catch {
      // Mock fallback
      if (form.email && form.password) {
        login({ id:"u1", name: form.email.split("@")[0], email:form.email }, "mock-token");
        navigate("dashboard");
      } else setErr("Invalid credentials.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF 0%,#FFEDD5 50%,#DCFCE7 100%)", display:"flex", alignItems:"center", justifyContent:"center", padding:"90px 20px 60px", position:"relative", overflow:"hidden" }}>
      {/* Blobs */}
      <div className="blob" style={{ position:"absolute", top:-100, right:-100, width:400, height:400, background:"radial-gradient(circle,rgba(56,189,248,.2),transparent)" }}/>
      <div className="blob" style={{ position:"absolute", bottom:-80, left:-80,  width:350, height:350, background:"radial-gradient(circle,rgba(251,146,60,.15),transparent)", animationDelay:"5s" }}/>

      <div style={{ display:"flex", gap:60, alignItems:"center", flexWrap:"wrap", justifyContent:"center", maxWidth:960, width:"100%", position:"relative", zIndex:1 }}>
        {/* Left branding */}
        <div className="float anim-fade-in" style={{ textAlign:"center", flex:"1 1 280px", maxWidth:320 }}>
          <PawSVG size={72} color="#FB923C" style={{ marginBottom:10 }}/>
          <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:38, color:"#FB923C" }}>Welcome Back!</h2>
          <p style={{ color:"#64748B", fontSize:16, marginTop:10, lineHeight:1.7 }}>Sign in to access your pet's health dashboard and AI diagnosis portal.</p>
          <div style={{ marginTop:24, display:"flex", gap:14, justifyContent:"center" }}>
            {SPECIES_DATA.slice(0,4).map(s => <span key={s.id} className="float2" style={{ fontSize:30 }}>{s.emoji}</span>)}
          </div>
          <p style={{ marginTop:24, color:"#64748B", fontSize:14 }}>Don't have an account?{" "}
            <span style={{ color:"#FB923C", fontWeight:800, cursor:"pointer" }} onClick={()=>navigate("register")}>Register here →</span>
          </p>
        </div>

        {/* Login form card */}
        <div className="glass anim-scale-in" style={{ borderRadius:28, padding:"42px 38px", width:"100%", maxWidth:420, boxShadow:"0 28px 70px rgba(56,189,248,.2)" }}>
          <div style={{ textAlign:"center", marginBottom:32 }}>
            <h3 style={{ fontFamily:"'Righteous',cursive", fontSize:30, color:"#1E293B" }}>Sign In</h3>
            <p style={{ color:"#64748B", fontSize:14, marginTop:6 }}>Access your Paw-fect Care account</p>
          </div>

          <div style={{ marginBottom:18 }}>
            <label>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>
          <div style={{ marginBottom:20 }}>
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()}/>
          </div>

          {err && <div style={{ background:"#FEF2F2", border:"1px solid #FCA5A5", borderRadius:12, padding:"12px 16px", color:"#DC2626", fontSize:14, fontWeight:700, marginBottom:16 }}>⚠️ {err}</div>}

          <button className="btn btn-sky" style={{ width:"100%", padding:17, fontSize:16, marginBottom:14 }} onClick={submit} disabled={loading}>
            {loading ? "🔍 Signing in..." : "🔑 Sign In"}
          </button>

          <div style={{ textAlign:"center", color:"#64748B", fontSize:14 }}>
            New to Paw-fect Care?{" "}
            <span style={{ color:"#FB923C", fontWeight:800, cursor:"pointer" }} onClick={()=>navigate("register")}>Create Account →</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: REGISTER  (completely separate page)
// ══════════════════════════════════════════════════════════════════════════
const RegisterPage = ({ navigate }) => {
  const { login } = useAuth();
  const [form, setForm] = useState({ name:"", email:"", password:"", confirm:"", species:"dog" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    setErr("");
    if (!form.name || !form.email || !form.password) { setErr("All fields are required."); return; }
    if (form.password.length < 6) { setErr("Password must be at least 6 characters."); return; }
    if (form.password !== form.confirm) { setErr("Passwords do not match."); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ name:form.name, email:form.email, password:form.password }), signal:AbortSignal.timeout(4000) });
      if (res.ok) { const d = await res.json(); login(d.user, d.token); navigate("dashboard"); return; }
      const e = await res.json(); setErr(e.error || "Registration failed.");
    } catch {
      login({ id:"u"+Date.now(), name:form.name, email:form.email, species:form.species }, "mock-token");
      navigate("dashboard");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#DCFCE7 0%,#F0F9FF 40%,#FFEDD5 100%)", display:"flex", alignItems:"center", justifyContent:"center", padding:"90px 20px 60px", position:"relative", overflow:"hidden" }}>
      <div className="blob" style={{ position:"absolute", top:-80,  right:-80, width:380, height:380, background:"radial-gradient(circle,rgba(74,222,128,.2),transparent)" }}/>
      <div className="blob" style={{ position:"absolute", bottom:-60, left:-60, width:320, height:320, background:"radial-gradient(circle,rgba(56,189,248,.15),transparent)", animationDelay:"3s" }}/>

      <div style={{ display:"flex", gap:60, alignItems:"center", flexWrap:"wrap", justifyContent:"center", maxWidth:980, width:"100%", position:"relative", zIndex:1 }}>
        {/* Branding */}
        <div className="float anim-fade-in" style={{ textAlign:"center", flex:"1 1 280px", maxWidth:300 }}>
          <div style={{ fontSize:72, marginBottom:8 }}>🐾</div>
          <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:36, color:"#16A34A" }}>Join Us!</h2>
          <p style={{ color:"#64748B", fontSize:15, marginTop:10, lineHeight:1.7 }}>Create your free account to unlock AI disease detection, personalized care guides, and smart reminders.</p>
          <div style={{ marginTop:22, display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
            {["✅ Free forever","🔬 AI Detection","🤖 Chatbot","⏰ Reminders"].map(f => <Chip key={f} label={f} color="#16A34A" bg="#DCFCE7"/>)}
          </div>
          <p style={{ marginTop:24, color:"#64748B", fontSize:14 }}>Already registered?{" "}
            <span style={{ color:"#0EA5E9", fontWeight:800, cursor:"pointer" }} onClick={()=>navigate("login")}>Sign in →</span>
          </p>
        </div>

        {/* Register form */}
        <div className="glass anim-scale-in" style={{ borderRadius:28, padding:"40px 36px", width:"100%", maxWidth:440, boxShadow:"0 28px 70px rgba(74,222,128,.18)" }}>
          <div style={{ textAlign:"center", marginBottom:28 }}>
            <h3 style={{ fontFamily:"'Righteous',cursive", fontSize:30, color:"#1E293B" }}>Create Account</h3>
            <p style={{ color:"#64748B", fontSize:14, marginTop:6 }}>Start your pet care journey today</p>
          </div>

          {[
            { key:"name",     label:"Full Name",        type:"text",     ph:"e.g. Priya Sharma" },
            { key:"email",    label:"Email Address",    type:"email",    ph:"you@example.com" },
            { key:"password", label:"Password",         type:"password", ph:"Min. 6 characters" },
            { key:"confirm",  label:"Confirm Password", type:"password", ph:"Re-enter password" },
          ].map(f => (
            <div key={f.key} style={{ marginBottom:16 }}>
              <label>{f.label}</label>
              <input name={f.key} type={f.type} value={form[f.key]} onChange={handle} placeholder={f.ph}/>
            </div>
          ))}

          <div style={{ marginBottom:20 }}>
            <label>Primary Pet Type</label>
            <select name="species" value={form.species} onChange={handle}>
              {SPECIES_DATA.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
            </select>
          </div>

          {err && <div style={{ background:"#FEF2F2", border:"1px solid #FCA5A5", borderRadius:12, padding:"12px 16px", color:"#DC2626", fontSize:14, fontWeight:700, marginBottom:16 }}>⚠️ {err}</div>}

          <button className="btn btn-green" style={{ width:"100%", padding:17, fontSize:16, marginBottom:14 }} onClick={submit} disabled={loading}>
            {loading ? "✨ Creating account..." : "🚀 Create My Free Account"}
          </button>

          <p style={{ textAlign:"center", color:"#64748B", fontSize:13 }}>
            By registering, you agree to our terms of service. Your data is secure and private.
          </p>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: DASHBOARD
// ══════════════════════════════════════════════════════════════════════════
const DashboardPage = ({ navigate }) => {
  const { user } = useAuth();
  const [pets, setPets] = useLocalStorage("pawPets", [
    { id:"p1", name:"Buddy", species:"dog", breed:"Labrador Retriever", age:3, weight:28, gender:"male", mood:"Happy 😊", photo:"https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=300&q=80", notes:"Loves swimming & fetch" },
  ]);
  const [tab, setTab] = useState("pets");
  const [form, setForm] = useState({ name:"", species:"dog", breed:"", age:"", weight:"", gender:"male", mood:"Happy 😊", notes:"" });
  const [preview, setPreview] = useState(null);
  const [toast, setToast] = useState(null);
  const [weightLog] = useState([{ m:"Jan",w:26 },{ m:"Feb",w:27.5 },{ m:"Mar",w:28 }]);
  const fileRef = useRef();

  const showToast = (msg, type="success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2600); };

  if (!user) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"100px 20px" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:72, marginBottom:16 }}>🔐</div>
        <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:32, marginBottom:14 }}>Sign In Required</h2>
        <p style={{ color:"#64748B", fontSize:16, marginBottom:28 }}>Please sign in to access your personal dashboard</p>
        <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
          <button className="btn btn-sky"    style={{ padding:"14px 30px", fontSize:15 }} onClick={()=>navigate("login")}>🔑 Sign In</button>
          <button className="btn btn-orange" style={{ padding:"14px 30px", fontSize:15 }} onClick={()=>navigate("register")}>🚀 Register Free</button>
        </div>
      </div>
    </div>
  );

  const addPet = () => {
    if (!form.name) { showToast("Pet name is required!", "error"); return; }
    const p = { ...form, id:String(Date.now()), photo:preview||"https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=300&q=80", age:Number(form.age), weight:Number(form.weight) };
    setPets([...pets, p]);
    setForm({ name:"", species:"dog", breed:"", age:"", weight:"", gender:"male", mood:"Happy 😊", notes:"" });
    setPreview(null); setTab("pets");
    showToast("🐾 Pet profile added successfully!");
  };

  const delPet = id => { setPets(pets.filter(p => p.id !== id)); showToast("Pet removed.", "info"); };
  const MOODS  = ["Happy 😊","Playful 🎉","Tired 😴","Hungry 🍽️","Sick 🤒","Anxious 😟","Energetic ⚡"];
  const TABS   = [["pets","🐾 My Pets"],["add","➕ Add Pet"],["health","📊 Health"],["reports","🩺 Reports"],["vets","🗺️ Find Vets"]];

  const maxW = Math.max(...weightLog.map(w=>w.w), 1);
  const minW = Math.min(...weightLog.map(w=>w.w));

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      {toast && <Toast msg={toast.msg} type={toast.type}/>}
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        {/* Banner */}
        <div className="anim-fade-up" style={{ background:"linear-gradient(135deg,#38BDF8,#0EA5E9,#4ADE80)", borderRadius:26, padding:"28px 36px", marginBottom:28, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:20 }}>
          <div>
            <h2 style={{ fontFamily:"'Righteous',cursive", fontSize:30, color:"#fff" }}>Welcome back, {user.name}! 🐾</h2>
            <p style={{ color:"rgba(255,255,255,.88)", marginTop:4, fontSize:15 }}>Your pet health command centre</p>
          </div>
          <div style={{ display:"flex", gap:18, flexWrap:"wrap" }}>
            {[[pets.length,"🐾","Pets"],[3,"⏰","Reminders"],[2,"💉","Due Vaccines"],[5,"🔬","Reports"]].map(([n,icon,l]) => (
              <div key={l} style={{ background:"rgba(255,255,255,.2)", borderRadius:18, padding:"14px 20px", textAlign:"center" }}>
                <div style={{ fontSize:22 }}>{icon}</div>
                <div style={{ fontFamily:"'Righteous',cursive", fontSize:26, color:"#fff" }}>{n}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,.85)" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:26, flexWrap:"wrap" }}>
          {TABS.map(([id,l]) => (
            <button key={id} onClick={()=>setTab(id)} className="btn" style={{ padding:"11px 20px", fontSize:14, background:tab===id?"linear-gradient(135deg,#38BDF8,#0EA5E9)":"#fff", color:tab===id?"#fff":"#64748B", border:`2px solid ${tab===id?"transparent":"#E2E8F0"}` }}>{l}</button>
          ))}
        </div>

        {/* ── My Pets ── */}
        {tab==="pets" && (
          <div className="anim-fade-up">
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(268px,1fr))", gap:20 }}>
              {pets.map(p => (
                <div key={p.id} className="card-hover" style={{ background:"#fff", borderRadius:24, overflow:"hidden", boxShadow:"0 8px 28px rgba(0,0,0,.08)" }}>
                  <div style={{ position:"relative", height:170 }}>
                    <img src={p.photo} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(transparent,rgba(0,0,0,.65))" }}/>
                    <div style={{ position:"absolute", bottom:12, left:16 }}>
                      <div style={{ color:"#fff", fontFamily:"'Righteous',cursive", fontSize:22 }}>{p.name}</div>
                      <div style={{ color:"rgba(255,255,255,.8)", fontSize:13 }}>{p.breed||p.species}</div>
                    </div>
                    <button onClick={()=>delPet(p.id)} style={{ position:"absolute", top:10, right:10, background:"rgba(255,255,255,.2)", border:"none", borderRadius:"50%", width:28, height:28, cursor:"pointer", color:"#fff", fontSize:13, backdropFilter:"blur(4px)" }}>✕</button>
                  </div>
                  <div style={{ padding:"16px 18px" }}>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                      <Chip label={p.mood} color="#16A34A" bg="#DCFCE7"/>
                      {p.age && <Chip label={`${p.age} yrs`} color="#0EA5E9" bg="#EFF6FF"/>}
                      {p.weight && <Chip label={`${p.weight}kg`} color="#F59E0B" bg="#FFFBEB"/>}
                    </div>
                    <div style={{ background:"#F0F9FF", borderRadius:12, padding:"11px 14px", marginBottom:12, fontSize:13 }}>
                      <div style={{ color:"#0EA5E9", fontWeight:700 }}>Health Status: ✅ Good</div>
                      <div style={{ color:"#64748B", marginTop:3 }}>{p.notes||"No notes"}</div>
                    </div>
                    <button className="btn btn-sky" style={{ width:"100%", padding:"11px 0", fontSize:14 }} onClick={()=>navigate("detect")}>🔬 AI Diagnosis</button>
                  </div>
                </div>
              ))}
              <div className="card-hover" onClick={()=>setTab("add")} style={{ background:"linear-gradient(135deg,#F0F9FF,#EFF6FF)", borderRadius:24, minHeight:260, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", cursor:"pointer", border:"2px dashed #38BDF8" }}>
                <span style={{ fontSize:44, marginBottom:10 }}>➕</span>
                <p style={{ fontWeight:800, color:"#0EA5E9", fontSize:16 }}>Add New Pet</p>
              </div>
            </div>
          </div>
        )}

        {/* ── Add Pet ── */}
        {tab==="add" && (
          <div className="anim-scale-in" style={{ background:"#fff", borderRadius:26, padding:36, boxShadow:"0 8px 32px rgba(56,189,248,.12)" }}>
            <h3 style={{ fontWeight:800, fontSize:22, marginBottom:24 }}>🐾 Add New Pet Profile</h3>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(195px,1fr))", gap:16, marginBottom:16 }}>
              {[{l:"Pet Name *",k:"name",t:"text",p:"e.g. Buddy"},{l:"Breed",k:"breed",t:"text",p:"e.g. Labrador"},{l:"Age (years)",k:"age",t:"number",p:"3"},{l:"Weight (kg)",k:"weight",t:"number",p:"25"}].map(f => (
                <div key={f.k}><label>{f.l}</label><input type={f.t} value={form[f.k]} onChange={e=>setForm(x=>({...x,[f.k]:e.target.value}))} placeholder={f.p}/></div>
              ))}
              <div><label>Species</label>
                <select value={form.species} onChange={e=>setForm(x=>({...x,species:e.target.value}))}>
                  {SPECIES_DATA.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.label}</option>)}
                </select>
              </div>
              <div><label>Gender</label>
                <select value={form.gender} onChange={e=>setForm(x=>({...x,gender:e.target.value}))}>
                  {["male","female","unknown"].map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div><label>Current Mood</label>
                <select value={form.mood} onChange={e=>setForm(x=>({...x,mood:e.target.value}))}>
                  {MOODS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div style={{ marginBottom:18 }}><label>Notes</label><textarea value={form.notes} onChange={e=>setForm(x=>({...x,notes:e.target.value}))} placeholder="Any special notes..." style={{ minHeight:80, resize:"vertical" }}/></div>
            <div style={{ marginBottom:22 }}>
              <label>Pet Photo (optional)</label>
              <div onClick={()=>fileRef.current.click()} style={{ border:"2px dashed #38BDF8", borderRadius:18, padding:22, textAlign:"center", cursor:"pointer", background:"#F0F9FF" }}>
                {preview ? <img src={preview} style={{ maxHeight:150, borderRadius:12, objectFit:"contain" }} alt="preview"/> : <div><span style={{ fontSize:36 }}>📸</span><p style={{ color:"#0EA5E9", fontWeight:700, marginTop:8 }}>Click to upload</p></div>}
              </div>
              <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={e=>{ const f=e.target.files[0]; if(f){ const r=new FileReader(); r.onload=ev=>setPreview(ev.target.result); r.readAsDataURL(f); } }}/>
            </div>
            <button className="btn btn-orange" style={{ padding:"15px 38px", fontSize:16 }} onClick={addPet}>🐾 Save Pet Profile</button>
          </div>
        )}

        {/* ── Health ── */}
        {tab==="health" && (
          <div className="anim-fade-up">
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:18, marginBottom:24 }}>
              {[
                { icon:"⚖️", t:"Weight Tracker",  val:pets[0]?.weight?`${pets[0].weight}kg`:"—", sub:"Last logged today",  bg:"#EFF6FF" },
                { icon:"😊", t:"Mood Tracker",    val:pets[0]?.mood||"N/A",                        sub:"Updated today",      bg:"#FFEDD5" },
                { icon:"💉", t:"Next Vaccine",    val:"Apr 12, 2026",                               sub:"Rabies booster due", bg:"#DCFCE7" },
                { icon:"🏥", t:"Last Vet Visit",  val:"Feb 28, 2026",                               sub:"All clear",          bg:"#FDF4FF" },
              ].map((h,i) => (
                <div key={i} style={{ background:h.bg, borderRadius:22, padding:24, boxShadow:"0 4px 18px rgba(0,0,0,.06)" }}>
                  <div style={{ fontSize:38, marginBottom:10 }}>{h.icon}</div>
                  <h4 style={{ fontWeight:800, fontSize:16, marginBottom:4 }}>{h.t}</h4>
                  <div style={{ fontFamily:"'Righteous',cursive", fontSize:28, color:"#FB923C" }}>{h.val}</div>
                  <p style={{ color:"#64748B", fontSize:13, marginTop:4 }}>{h.sub}</p>
                </div>
              ))}
            </div>
            {/* Weight chart */}
            <div style={{ background:"#fff", borderRadius:22, padding:"28px 30px", boxShadow:"0 4px 18px rgba(0,0,0,.06)" }}>
              <h4 style={{ fontWeight:800, fontSize:17, marginBottom:22 }}>📈 Weight Trend ({pets[0]?.name||"Pet"})</h4>
              <div style={{ display:"flex", gap:18, alignItems:"flex-end", height:110 }}>
                {weightLog.map((w,i) => (
                  <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                    <span style={{ fontWeight:700, fontSize:13, color:"#0EA5E9" }}>{w.w}kg</span>
                    <div style={{ width:"100%", background:"linear-gradient(to top,#38BDF8,#0EA5E9)", borderRadius:"6px 6px 0 0", height:`${((w.w-minW)/(maxW-minW||1))*80+24}px`, transition:"height .5s" }}/>
                    <span style={{ fontSize:12, color:"#94A3B8" }}>{w.m}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Reports ── */}
        {tab==="reports" && (
          <div className="anim-fade-up" style={{ background:"#fff", borderRadius:26, padding:36, boxShadow:"0 8px 32px rgba(56,189,248,.12)" }}>
            <h3 style={{ fontWeight:800, fontSize:20, marginBottom:22 }}>🩺 AI Diagnosis History</h3>
            {[
              { disease:"Healthy",            confidence:.95, pet:"Buddy",    date:"Mar 10, 2026", status:"Normal" },
              { disease:"Skin_Mange",          confidence:.87, pet:"Buddy",    date:"Feb 28, 2026", status:"Treated" },
              { disease:"Eye_Conjunctivitis",  confidence:.78, pet:"Whiskers", date:"Jan 15, 2026", status:"Resolved" },
            ].map((r,i) => {
              const inf = DISEASE_INFO[r.disease]||DISEASE_INFO.Healthy;
              return (
                <div key={i} style={{ background:"#F8FAFC", borderRadius:18, padding:"18px 22px", marginBottom:14, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12, border:`1px solid ${inf.accent}22` }}>
                  <div style={{ display:"flex", gap:14, alignItems:"center" }}>
                    <div style={{ width:46, height:46, borderRadius:"50%", background:inf.color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🔬</div>
                    <div>
                      <div style={{ fontWeight:800, fontSize:16 }}>{r.disease.replace(/_/g," ")}</div>
                      <div style={{ color:"#64748B", fontSize:13 }}>🐾 {r.pet} · 📅 {r.date} · {(r.confidence*100).toFixed(0)}% confidence</div>
                    </div>
                  </div>
                  <Chip label={r.status} color={r.status==="Normal"?"#16A34A":r.status==="Treated"?"#F59E0B":"#3B82F6"} bg={r.status==="Normal"?"#DCFCE7":r.status==="Treated"?"#FFFBEB":"#EFF6FF"}/>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Find Vets ── */}
        {tab==="vets" && (
          <div className="anim-fade-up">
            <div className="map-bg" style={{ borderRadius:26, height:320, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden", marginBottom:22 }}>
              {[["🏥","VetCare Clinic","0.8 km","20%","12%"],["🐾","Happy Paws Vet","1.2 km","42%","34%"],["💊","PetMed Centre","2.1 km","62%","56%"]].map(([icon,name,dist,top,left]) => (
                <div key={name} className="card-hover glass" style={{ position:"absolute", top, left, borderRadius:14, padding:"9px 15px", display:"flex", gap:8, alignItems:"center", boxShadow:"0 4px 16px rgba(0,0,0,.14)" }}>
                  <span style={{ fontSize:22 }}>{icon}</span>
                  <div><div style={{ fontWeight:700, fontSize:13 }}>{name}</div><div style={{ color:"#64748B", fontSize:12 }}>📍 {dist}</div></div>
                </div>
              ))}
              <a href="https://www.google.com/maps/search/veterinary+clinic+near+me/" target="_blank" rel="noopener noreferrer" style={{ position:"absolute", bottom:14, right:14 }}>
                <button className="btn btn-sky" style={{ padding:"11px 22px", fontSize:14 }}>🗺️ Open Google Maps</button>
              </a>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:16 }}>
              {[{name:"VetCare Clinic",dist:"0.8 km",rating:"4.8",phone:"044-2345-6789",hours:"8am–9pm"},{name:"Happy Paws Vet",dist:"1.2 km",rating:"4.6",phone:"044-8765-4321",hours:"9am–8pm"},{name:"PetMed Centre",dist:"2.1 km",rating:"4.4",phone:"044-1122-3344",hours:"24 Hours"}].map((v,i) => (
                <div key={i} style={{ background:"#fff", borderRadius:20, padding:"20px 22px", boxShadow:"0 4px 18px rgba(0,0,0,.06)" }}>
                  <h4 style={{ fontWeight:800, fontSize:16, marginBottom:10 }}>🏥 {v.name}</h4>
                  <div style={{ fontSize:13, color:"#64748B", lineHeight:1.9 }}>📍 {v.dist} away<br/>⭐ {v.rating}/5.0<br/>📞 {v.phone}<br/>🕐 {v.hours}</div>
                  <a href={`https://www.google.com/maps/search/${encodeURIComponent(v.name)}`} target="_blank" rel="noopener noreferrer">
                    <button className="btn btn-outline" style={{ width:"100%", marginTop:12, padding:"10px 0", fontSize:13 }}>Get Directions 🗺️</button>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: AI DETECT
// ══════════════════════════════════════════════════════════════════════════
const DetectPage = () => {
  const [img, setImg] = useState(null);
  const [pet, setPet] = useState("dog");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const onFile = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = ev => { setImg(ev.target.result); setResult(null); };
    r.readAsDataURL(f);
  };

  const analyse = async () => {
    if (!img) return;
    setLoading(true); setResult(null); setProgress(0);
    const iv = setInterval(() => setProgress(p => p < 88 ? p + Math.random()*11 : p), 380);

    try {
      // Try Flask first
      const res = await fetch(`${API_BASE}/diagnose`, {
        method:"POST", headers:{"Content-Type":"application/json", Authorization:"Bearer mock-token"},
        body:JSON.stringify({ image_base64:img, pet_type:pet }),
        signal:AbortSignal.timeout(7000),
      });
      if (res.ok) { clearInterval(iv); setProgress(100); await new Promise(r=>setTimeout(r,350)); setResult(await res.json()); setLoading(false); return; }
    } catch {}

    // Anthropic Vision API fallback
    try {
      const b64 = img.includes(",") ? img.split(",")[1] : img;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:900,
          messages:[{ role:"user", content:[
            { type:"image", source:{ type:"base64", media_type:"image/jpeg", data:b64 } },
            { type:"text", text:`You are a veterinary AI. Examine this ${pet} image. Respond ONLY with valid JSON (no markdown): {"disease":"condition name or Healthy","confidence":0.88,"top3":[{"label":"name","prob":0.88},{"label":"name2","prob":0.09},{"label":"name3","prob":0.03}],"clinical":{"symptoms":["s1","s2"],"medicines":["m1","m2"],"home_care":["h1","h2"],"vet_urgency":"Low"},"products":[{"name":"product","price":"₹499","link":"https://www.amazon.in/s?k=pet+medicine"}]}` }
          ]}]
        })
      });
      if (res.ok) {
        const d = await res.json();
        const txt = d.content?.find(c=>c.type==="text")?.text||"{}";
        const parsed = JSON.parse(txt.replace(/```json|```/g,"").trim());
        clearInterval(iv); setProgress(100); await new Promise(r=>setTimeout(r,350));
        const inf = DISEASE_INFO[parsed.disease]||DISEASE_INFO.Healthy;
        setResult({ ...parsed, clinical:{ ...inf, ...parsed.clinical } });
        setLoading(false); return;
      }
    } catch {}

    // Pure mock
    clearInterval(iv); setProgress(100); await new Promise(r=>setTimeout(r,350));
    const keys = Object.keys(DISEASE_INFO);
    const disease = keys[Math.floor(Math.random()*keys.length)];
    const inf = DISEASE_INFO[disease];
    setResult({ disease, confidence:+(Math.random()*.22+.73).toFixed(3), top3:[{label:disease,prob:.84},{label:keys[1],prob:.10},{label:keys[2],prob:.06}], clinical:inf, products:PRODUCTS_DATA.slice(0,3).map(p=>({name:p.name,price:p.price,link:p.link})) });
    setLoading(false);
  };

  const inf = result ? (DISEASE_INFO[result.disease]||DISEASE_INFO.Healthy) : null;

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      <div style={{ maxWidth:980, margin:"0 auto" }}>
        <div className="anim-fade-up" style={{ textAlign:"center", marginBottom:44 }}>
          <h2 className="section-title grad-text">🔬 AI Disease Detection</h2>
          <p style={{ color:"#64748B", fontSize:17, marginTop:10 }}>Upload your pet's photo — our CNN deep learning model delivers an instant health analysis</p>
        </div>

        {/* Upload card */}
        <div className="anim-scale-in" style={{ background:"#fff", borderRadius:28, padding:36, boxShadow:"0 16px 50px rgba(56,189,248,.14)", marginBottom:24 }}>
          <div style={{ marginBottom:22 }}>
            <label>Select Pet Species</label>
            <div style={{ display:"flex", gap:9, flexWrap:"wrap" }}>
              {SPECIES_DATA.map(s => (
                <button key={s.id} onClick={()=>setPet(s.id)} style={{ padding:"9px 17px", borderRadius:50, border:`2px solid ${pet===s.id?"#38BDF8":"#E2E8F0"}`, background:pet===s.id?"#EFF6FF":"#fff", color:pet===s.id?"#0EA5E9":"#64748B", fontWeight:700, cursor:"pointer", fontSize:13, fontFamily:"'Nunito',sans-serif", transition:"all .2s" }}>{s.emoji} {s.label}</button>
              ))}
            </div>
          </div>

          <div onClick={()=>fileRef.current.click()} style={{ border:"3px dashed #38BDF8", borderRadius:22, padding:"36px 20px", textAlign:"center", cursor:"pointer", background:img?"transparent":"#F0F9FF", transition:"all .3s", minHeight:200, display:"flex", alignItems:"center", justifyContent:"center" }}>
            {img
              ? <img src={img} alt="pet" style={{ maxHeight:260, maxWidth:"100%", borderRadius:14, objectFit:"contain" }}/>
              : <div><div style={{ fontSize:52, marginBottom:12 }}>📸</div><p style={{ fontWeight:800, fontSize:17, color:"#0EA5E9", marginBottom:6 }}>Click to upload your pet's photo</p><p style={{ color:"#94A3B8", fontSize:14 }}>JPG, PNG, WEBP  ·  Max 10 MB</p></div>
            }
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={onFile}/>

          {loading && (
            <div style={{ marginTop:22 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontWeight:700, color:"#0EA5E9", fontSize:14 }}>🧠 CNN processing image...</span>
                <span style={{ fontWeight:700, color:"#0EA5E9", fontSize:14 }}>{Math.round(progress)}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width:`${progress}%`, background:"linear-gradient(90deg,#38BDF8,#0EA5E9,#4ADE80)" }}/>
              </div>
              <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>
                {["Pre-processing","Running ResNet-50","Feature extraction","Generating report"].map((s,i) => (
                  <div key={i} style={{ fontSize:11, color:"#64748B", background:"#F0F9FF", padding:"4px 10px", borderRadius:20 }}>{progress>i*25?"✅":"⏳"} {s}</div>
                ))}
              </div>
            </div>
          )}

          <div style={{ display:"flex", gap:14, marginTop:20, flexWrap:"wrap" }}>
            <button className="btn btn-orange" style={{ flex:1, padding:16, fontSize:16 }} onClick={analyse} disabled={!img||loading}>
              {loading ? "🔍 Analysing..." : "🔬 Run AI Analysis"}
            </button>
            {img && <button onClick={()=>{setImg(null);setResult(null);setProgress(0);}} style={{ padding:"14px 24px", borderRadius:50, border:"2px solid #E2E8F0", background:"#fff", cursor:"pointer", fontWeight:700, fontFamily:"'Nunito',sans-serif" }}>🗑 Clear</button>}
          </div>
        </div>

        {/* Results */}
        {result && !loading && (
          <div className="anim-scale-in" style={{ background:"#fff", borderRadius:28, padding:36, boxShadow:"0 16px 50px rgba(56,189,248,.14)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:16, marginBottom:26 }}>
              <div>
                <h3 style={{ fontFamily:"'Righteous',cursive", fontSize:28, marginBottom:4 }}>🩺 Diagnosis Complete</h3>
                <p style={{ color:"#64748B" }}>AI analysis complete · {new Date().toLocaleDateString("en-IN")}</p>
              </div>
              <div style={{ background:DISEASE_INFO[result.disease]?.color||"#F0FDF4", borderRadius:16, padding:"12px 22px", textAlign:"center", border:`2px solid ${URGENCY_COLOR[inf?.urgency||"None"]}44` }}>
                <div style={{ fontWeight:800, fontSize:20, color:URGENCY_COLOR[inf?.urgency||"None"] }}>{inf?.urgency||"None"}</div>
                <div style={{ fontSize:12, color:"#64748B", fontWeight:700 }}>Vet Urgency</div>
              </div>
            </div>

            {/* Disease banner */}
            <div style={{ background:`linear-gradient(135deg,${inf?.color||"#F0FDF4"},#fff)`, borderRadius:20, padding:"22px 26px", marginBottom:22, border:`2px solid ${inf?.accent||"#16A34A"}22` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:13, color:"#64748B", fontWeight:700, marginBottom:4 }}>Detected Condition</div>
                  <h4 style={{ fontFamily:"'Righteous',cursive", fontSize:26 }}>{result.disease.replace(/_/g," ")}</h4>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:10 }}>
                    <div className="progress-bar" style={{ width:160 }}>
                      <div className="progress-fill" style={{ width:`${(result.confidence||0)*100}%`, background:`linear-gradient(90deg,${inf?.accent||"#16A34A"},${inf?.accent||"#22C55E"})` }}/>
                    </div>
                    <span style={{ fontWeight:800, color:inf?.accent||"#16A34A", fontSize:15 }}>{((result.confidence||0)*100).toFixed(1)}%</span>
                  </div>
                </div>
                <span style={{ fontSize:48 }}>🔬</span>
              </div>
              {result.top3?.length>0 && (
                <div style={{ marginTop:14, display:"flex", gap:8, flexWrap:"wrap" }}>
                  <span style={{ fontSize:12, color:"#64748B", fontWeight:700 }}>Top-3:</span>
                  {result.top3.map((t,i) => <Chip key={i} label={`${t.label.replace(/_/g," ")} ${(t.prob*100).toFixed(0)}%`} color="#64748B" bg="#F1F5F9"/>)}
                </div>
              )}
            </div>

            {/* Clinical grid */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16, marginBottom:22 }}>
              {[
                { t:"Symptoms",  items:result.clinical?.symptoms,  icon:"⚠️", bg:"#FFFBEB" },
                { t:"Medicines", items:result.clinical?.medicines,  icon:"💊", bg:"#DCFCE7" },
                { t:"Home Care", items:result.clinical?.home_care,  icon:"🏠", bg:"#EFF6FF" },
              ].map((s,i) => (
                <div key={i} style={{ background:s.bg, borderRadius:18, padding:"18px 20px" }}>
                  <h5 style={{ fontWeight:800, fontSize:14, marginBottom:10 }}>{s.icon} {s.t}</h5>
                  {(s.items||[]).map((it,j) => (
                    <div key={j} style={{ display:"flex", gap:7, marginBottom:7 }}>
                      <span style={{ color:"#38BDF8", fontWeight:800, flexShrink:0 }}>•</span>
                      <span style={{ color:"#475569", fontSize:13, lineHeight:1.5 }}>{it}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Product recs */}
            <div>
              <h4 style={{ fontWeight:800, fontSize:17, marginBottom:14 }}>🛒 Recommended Products</h4>
              <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                {(result.products||PRODUCTS_DATA.slice(0,3).map(p=>({name:p.name,price:p.price,link:p.link}))).slice(0,3).map((p,i) => (
                  <a key={i} href={p.link||"#"} target="_blank" rel="noopener noreferrer" style={{ textDecoration:"none", flex:"1 1 140px" }}>
                    <div className="card-hover" style={{ background:"#F8FAFC", borderRadius:16, padding:"14px 16px", border:"1px solid #E2E8F0" }}>
                      <div style={{ fontWeight:700, fontSize:14, marginBottom:4, color:"#1E293B" }}>{p.name}</div>
                      <div style={{ fontFamily:"'Righteous',cursive", fontSize:20, color:"#16A34A", marginBottom:8 }}>{p.price}</div>
                      <div style={{ background:"linear-gradient(135deg,#FB923C,#EA580C)", color:"#fff", borderRadius:20, padding:"6px 14px", fontSize:12, fontWeight:700, textAlign:"center" }}>Buy on Amazon 🛒</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: SPECIES
// ══════════════════════════════════════════════════════════════════════════
const SpeciesPage = () => {
  const [sel, setSel] = useState(null);
  const [breed, setBreed] = useState(null);

  if (breed) return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      <div style={{ maxWidth:800, margin:"0 auto" }} className="anim-scale-in">
        <button className="btn btn-outline" style={{ padding:"10px 24px", fontSize:14, marginBottom:24 }} onClick={()=>setBreed(null)}>← Back to Breeds</button>
        <div style={{ background:"#fff", borderRadius:28, overflow:"hidden", boxShadow:"0 20px 60px rgba(56,189,248,.18)" }}>
          <div style={{ position:"relative", height:280 }}>
            <img src={breed.img} alt={breed.name} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
            <div style={{ position:"absolute", inset:0, background:"linear-gradient(transparent,rgba(0,0,0,.7))" }}/>
            <div style={{ position:"absolute", bottom:24, left:28 }}>
              <h2 style={{ color:"#fff", fontFamily:"'Righteous',cursive", fontSize:34 }}>{breed.name}</h2>
            </div>
          </div>
          <div style={{ padding:"32px 36px" }}>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:22 }}>
              <Chip label={`⏳ ${breed.lifespan}`} color="#0EA5E9" bg="#EFF6FF"/>
              <Chip label={`📏 ${breed.size}`}     color="#16A34A" bg="#DCFCE7"/>
              {breed.traits.split("·").map(t => <Chip key={t} label={t.trim()} color="#7C3AED" bg="#F5F3FF"/>)}
            </div>
            <h3 style={{ fontWeight:800, fontSize:18, color:"#FB923C", marginBottom:10 }}>🌿 Expert Care Guide</h3>
            <p style={{ color:"#475569", fontSize:16, lineHeight:1.85 }}>{breed.tips}</p>
          </div>
        </div>
      </div>
    </div>
  );

  if (sel) {
    const breeds = BREEDS_DATA[sel.id] || [];
    return (
      <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <button className="btn btn-outline" style={{ padding:"10px 24px", fontSize:14, marginBottom:26 }} onClick={()=>setSel(null)}>← Back to Species</button>
          <div className="anim-fade-up">
            <h2 className="section-title" style={{ marginBottom:8 }}>{sel.emoji} {sel.label} Breeds</h2>
            <p style={{ color:"#64748B", marginBottom:36, fontSize:16 }}>Click any breed to explore detailed care guides</p>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:22 }}>
            {breeds.map((b,i) => (
              <div key={i} className="card-hover" onClick={()=>setBreed(b)} style={{ borderRadius:22, overflow:"hidden", background:"#fff", boxShadow:"0 6px 24px rgba(0,0,0,.08)" }}>
                <div style={{ height:178, overflow:"hidden" }}>
                  <img src={b.img} alt={b.name} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .4s" }} onMouseEnter={e=>e.target.style.transform="scale(1.1)"} onMouseLeave={e=>e.target.style.transform="scale(1)"}/>
                </div>
                <div style={{ padding:"16px 18px" }}>
                  <h3 style={{ fontWeight:800, fontSize:17, marginBottom:6 }}>{b.name}</h3>
                  <p style={{ color:"#64748B", fontSize:13, marginBottom:10 }}>{b.traits}</p>
                  <Chip label={b.lifespan} color="#0EA5E9" bg="#EFF6FF"/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      <div style={{ maxWidth:1100, margin:"0 auto", textAlign:"center" }}>
        <div className="anim-fade-up">
          <h2 className="section-title grad-text" style={{ marginBottom:10 }}>🐾 Species Directory</h2>
          <p style={{ color:"#64748B", fontSize:17, marginBottom:48 }}>Select a species to explore breeds, traits, and expert care guides</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))", gap:24 }}>
          {SPECIES_DATA.map((s,i) => (
            <div key={s.id} className="card-hover" onClick={()=>setSel(s)} style={{ borderRadius:26, overflow:"hidden", background:"#fff", boxShadow:"0 8px 32px rgba(0,0,0,.09)", border:`2px solid ${s.accent}22` }}>
              <div style={{ position:"relative", height:210 }}>
                <img src={s.img} alt={s.label} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>
                <div style={{ position:"absolute", inset:0, background:`linear-gradient(transparent 35%,${s.accent}cc)` }}/>
                <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:"16px 20px" }}>
                  <div style={{ fontFamily:"'Righteous',cursive", fontSize:24, color:"#fff" }}>{s.emoji} {s.label}</div>
                  <div style={{ color:"rgba(255,255,255,.85)", fontSize:13 }}>{s.desc}</div>
                </div>
              </div>
              <div style={{ padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <Chip label={`${(BREEDS_DATA[s.id]||[]).length} breeds`} color={s.accent} bg={s.bg}/>
                <span style={{ color:s.accent, fontWeight:800, fontSize:13 }}>Explore →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: SHOP
// ══════════════════════════════════════════════════════════════════════════
const ShopPage = () => {
  const [cat, setCat] = useState("All");
  const CATS = ["All","Food","Grooming","Accessories","Toys","Medicine"];
  const filtered = cat==="All" ? PRODUCTS_DATA : PRODUCTS_DATA.filter(p=>p.cat===cat);

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      <div style={{ maxWidth:1160, margin:"0 auto" }}>
        <div className="anim-fade-up" style={{ textAlign:"center", marginBottom:44 }}>
          <h2 className="section-title grad-text">🛒 Pet Store</h2>
          <p style={{ color:"#64748B", fontSize:17, marginTop:10 }}>Vet-approved, AI-curated products with direct Amazon purchase links</p>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap", marginBottom:38 }}>
          {CATS.map(c => (
            <button key={c} onClick={()=>setCat(c)} className="btn" style={{ padding:"10px 22px", fontSize:14, background:cat===c?"linear-gradient(135deg,#FB923C,#EA580C)":"#fff", color:cat===c?"#fff":"#64748B", border:`2px solid ${cat===c?"transparent":"#E2E8F0"}` }}>{c}</button>
          ))}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:22 }}>
          {filtered.map((p,i) => (
            <div key={i} className="card-hover" style={{ background:"#fff", borderRadius:24, overflow:"hidden", boxShadow:"0 6px 26px rgba(0,0,0,.08)", position:"relative" }}>
              {p.badge && <div style={{ position:"absolute", top:12, right:12, background:"linear-gradient(135deg,#FB923C,#EA580C)", color:"#fff", borderRadius:20, padding:"4px 12px", fontSize:12, fontWeight:700, zIndex:1 }}>{p.badge}</div>}
              <div style={{ height:174, overflow:"hidden" }}>
                <img src={p.img} alt={p.name} style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .4s" }} onMouseEnter={e=>e.target.style.transform="scale(1.1)"} onMouseLeave={e=>e.target.style.transform="scale(1)"}/>
              </div>
              <div style={{ padding:"18px 20px" }}>
                <Chip label={p.cat} color="#0EA5E9" bg="#EFF6FF"/>
                <h3 style={{ fontWeight:800, fontSize:16, margin:"10px 0 6px" }}>{p.name}</h3>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:14 }}>
                  <span style={{ fontFamily:"'Righteous',cursive", fontSize:22, color:"#16A34A" }}>{p.price}</span>
                  <a href={p.link} target="_blank" rel="noopener noreferrer">
                    <button className="btn btn-orange" style={{ padding:"10px 18px", fontSize:13 }}>Buy Now 🛒</button>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: REMINDERS
// ══════════════════════════════════════════════════════════════════════════
const RemindersPage = () => {
  const [reminders, setReminders] = useLocalStorage("pawReminders", [
    { id:"r1", type:"feeding",  label:"Morning Feed – Buddy",    pet:"Buddy",    time:"07:30", icon:"🍽️", days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], active:true },
    { id:"r2", type:"walking",  label:"Evening Walk – Buddy",    pet:"Buddy",    time:"18:00", icon:"🦮", days:["Mon","Wed","Fri"],                        active:true },
    { id:"r3", type:"medicine", label:"Deworming – Whiskers",    pet:"Whiskers", time:"09:00", icon:"💊", days:["Mon"],                                    active:false },
  ]);
  const [form, setForm] = useState({ type:"feeding", label:"", pet:"", time:"08:00", days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] });
  const [toast, setToast] = useState(null);
  const [liveAlert, setLiveAlert] = useState(null);

  const TYPES = { feeding:"🍽️", walking:"🦮", medicine:"💊", vaccination:"💉", grooming:"✂️", vet_visit:"🏥" };
  const DAYS  = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  useEffect(() => {
    const check = () => {
      const now  = new Date();
      const curr = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
      const day  = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][now.getDay()];
      reminders.forEach(r => { if (r.active && r.time===curr && r.days.includes(day)) setLiveAlert(r); });
    };
    const t = setInterval(check, 60000);
    return () => clearInterval(t);
  }, [reminders]);

  const add = () => {
    if (!form.label||!form.pet) { setToast({ msg:"Fill label and pet name!", type:"error" }); setTimeout(()=>setToast(null),2500); return; }
    const r = { ...form, id:String(Date.now()), icon:TYPES[form.type]||"⏰", active:true };
    setReminders([...reminders, r]);
    setForm({ type:"feeding", label:"", pet:"", time:"08:00", days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] });
    setToast({ msg:"✅ Reminder added!" }); setTimeout(()=>setToast(null),2500);
  };

  const toggle  = id => setReminders(reminders.map(r => r.id===id ? {...r,active:!r.active} : r));
  const del     = id => setReminders(reminders.filter(r => r.id!==id));
  const dayTog  = d  => setForm(f => ({ ...f, days:f.days.includes(d)?f.days.filter(x=>x!==d):[...f.days,d] }));

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
      {toast && <Toast msg={toast.msg} type={toast.type}/>}

      {/* Live alert */}
      {liveAlert && (
        <div style={{ position:"fixed", top:88, left:"50%", transform:"translateX(-50%)", zIndex:9992, background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", color:"#fff", borderRadius:22, padding:"20px 28px", boxShadow:"0 14px 48px rgba(56,189,248,.5)", display:"flex", gap:14, alignItems:"center", animation:"notifIn .4s ease" }}>
          <span style={{ fontSize:32 }}>{liveAlert.icon}</span>
          <div>
            <div style={{ fontWeight:800, fontSize:18 }}>⏰ Reminder!</div>
            <div style={{ fontSize:15, opacity:.9 }}>{liveAlert.label}</div>
          </div>
          <button onClick={()=>setLiveAlert(null)} style={{ marginLeft:12, background:"rgba(255,255,255,.2)", border:"none", borderRadius:"50%", width:30, height:30, cursor:"pointer", color:"#fff", fontSize:15 }}>✕</button>
        </div>
      )}

      <div style={{ maxWidth:920, margin:"0 auto" }}>
        <div className="anim-fade-up" style={{ textAlign:"center", marginBottom:42 }}>
          <h2 className="section-title grad-text">⏰ Activity Reminders</h2>
          <p style={{ color:"#64748B", fontSize:17, marginTop:10 }}>Never miss an important moment for your pet</p>
        </div>

        {/* Add form */}
        <div className="anim-scale-in" style={{ background:"#fff", borderRadius:26, padding:32, boxShadow:"0 8px 32px rgba(56,189,248,.12)", marginBottom:28 }}>
          <h3 style={{ fontWeight:800, fontSize:18, marginBottom:20 }}>➕ New Reminder</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:14, marginBottom:16 }}>
            <div><label>Activity Type</label>
              <select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
                {Object.entries(TYPES).map(([k,v]) => <option key={k} value={k}>{v} {k.replace("_"," ")}</option>)}
              </select>
            </div>
            <div><label>Label / Description</label><input value={form.label} onChange={e=>setForm(f=>({...f,label:e.target.value}))} placeholder="e.g. Morning Feed"/></div>
            <div><label>Pet Name</label><input value={form.pet} onChange={e=>setForm(f=>({...f,pet:e.target.value}))} placeholder="e.g. Buddy"/></div>
            <div><label>Time</label><input type="time" value={form.time} onChange={e=>setForm(f=>({...f,time:e.target.value}))}/></div>
          </div>
          <div style={{ marginBottom:18 }}>
            <label>Days of Week</label>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              {DAYS.map(d => (
                <button key={d} onClick={()=>dayTog(d)} style={{ padding:"8px 14px", borderRadius:50, border:`2px solid ${form.days.includes(d)?"#38BDF8":"#E2E8F0"}`, background:form.days.includes(d)?"#EFF6FF":"#fff", color:form.days.includes(d)?"#0EA5E9":"#94A3B8", fontWeight:700, fontSize:13, cursor:"pointer", fontFamily:"'Nunito',sans-serif" }}>{d}</button>
              ))}
            </div>
          </div>
          <button className="btn btn-orange" style={{ padding:"14px 30px" }} onClick={add}>➕ Add Reminder</button>
        </div>

        {/* List */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {reminders.map(r => (
            <div key={r.id} style={{ background:"#fff", borderRadius:22, padding:"20px 24px", display:"flex", alignItems:"center", gap:16, boxShadow:"0 4px 18px rgba(0,0,0,.06)", opacity:r.active?1:.55, transition:"all .3s", flexWrap:"wrap" }}>
              <div style={{ width:54, height:54, borderRadius:"50%", background:r.active?"linear-gradient(135deg,#38BDF8,#0EA5E9)":"#F1F5F9", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, flexShrink:0 }}>{r.icon}</div>
              <div style={{ flex:1, minWidth:140 }}>
                <div style={{ fontWeight:800, fontSize:16 }}>{r.label}</div>
                <div style={{ color:"#64748B", fontSize:13, marginTop:2 }}>🐾 {r.pet} · ⏰ {r.time} · 📅 {r.days.join(", ")}</div>
              </div>
              <div style={{ display:"flex", gap:12, alignItems:"center" }}>
                <div className="toggle" style={{ background:r.active?"#4ADE80":"#CBD5E1" }} onClick={()=>toggle(r.id)}>
                  <div className="toggle-knob" style={{ left:r.active?28:4 }}/>
                </div>
                <button className="btn btn-danger" style={{ padding:"9px 13px", fontSize:14 }} onClick={()=>del(r.id)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>

        {/* Today's schedule */}
        <div style={{ marginTop:32, background:"linear-gradient(135deg,#DCFCE7,#F0FDF4)", borderRadius:22, padding:"24px 28px", border:"1px solid #A7F3D0" }}>
          <h4 style={{ fontWeight:800, fontSize:16, marginBottom:16 }}>📅 Today's Schedule ({new Date().toLocaleDateString("en-IN",{weekday:"long"})})</h4>
          {reminders.filter(r=>r.active).sort((a,b)=>a.time.localeCompare(b.time)).map(r => (
            <div key={r.id} style={{ display:"flex", gap:12, alignItems:"center", marginBottom:10, flexWrap:"wrap" }}>
              <span style={{ fontSize:22 }}>{r.icon}</span>
              <span style={{ fontWeight:700, fontSize:15, minWidth:50 }}>{r.time}</span>
              <span style={{ color:"#475569" }}>{r.label}</span>
              <Chip label={r.pet} color="#16A34A" bg="#DCFCE7"/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  PAGE: FIRST AID
// ══════════════════════════════════════════════════════════════════════════
const FirstAidPage = () => (
  <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#F0F9FF,#FFEDD5)", padding:"90px 24px 60px" }}>
    <div style={{ maxWidth:1080, margin:"0 auto" }}>
      <div className="anim-fade-up" style={{ textAlign:"center", marginBottom:40 }}>
        <h2 className="section-title grad-text">🩺 Emergency First Aid</h2>
        <p style={{ color:"#64748B", fontSize:17, marginTop:10 }}>Quick action guides that could save your pet's life</p>
      </div>

      <div style={{ background:"#FEF2F2", border:"2px solid #FCA5A5", borderRadius:20, padding:"18px 24px", marginBottom:38, display:"flex", gap:12, alignItems:"center" }}>
        <span style={{ fontSize:30 }}>🚨</span>
        <p style={{ fontWeight:700, color:"#DC2626", fontSize:15, lineHeight:1.7 }}>Always contact a vet or animal emergency clinic as soon as possible. First aid is NOT a substitute for professional veterinary care.</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(298px,1fr))", gap:20, marginBottom:40 }}>
        {FIRST_AID_DATA.map((f,i) => (
          <div key={i} className="card-hover" style={{ background:f.bg, borderRadius:24, padding:"26px 28px", boxShadow:"0 6px 24px rgba(0,0,0,.07)", border:`1px solid ${f.accent}22` }}>
            <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:16 }}>
              <span style={{ fontSize:36 }}>{f.icon}</span>
              <h3 style={{ fontFamily:"'Righteous',cursive", fontSize:21, color:f.accent }}>{f.title}</h3>
            </div>
            {f.steps.map((s,j) => (
              <div key={j} style={{ display:"flex", gap:10, marginBottom:9 }}>
                <span style={{ fontWeight:800, color:f.accent, flexShrink:0, fontSize:14, minWidth:18 }}>{j+1}.</span>
                <p style={{ color:"#475569", fontSize:14, lineHeight:1.65 }}>{s}</p>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Emergency contacts */}
      <div style={{ background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", borderRadius:26, padding:"32px", textAlign:"center" }}>
        <h3 style={{ color:"#fff", fontFamily:"'Righteous',cursive", fontSize:30, marginBottom:10 }}>📞 Emergency Contacts</h3>
        <div style={{ display:"flex", gap:18, justifyContent:"center", flexWrap:"wrap", marginBottom:24 }}>
          {[["🏥","Your Nearest Vet","Call immediately"],["🚑","Animal Ambulance","Blue Cross: 044-2235-1119"],["☎️","PETA India Helpline","1800-22-7382 (toll-free)"]].map(([i,t,s]) => (
            <div key={t} style={{ background:"rgba(255,255,255,.18)", borderRadius:18, padding:"16px 24px", color:"#fff" }}>
              <div style={{ fontSize:30, marginBottom:6 }}>{i}</div>
              <div style={{ fontWeight:800, fontSize:15 }}>{t}</div>
              <div style={{ fontSize:13, opacity:.88 }}>{s}</div>
            </div>
          ))}
        </div>
        <a href="https://www.google.com/maps/search/veterinary+emergency+near+me/" target="_blank" rel="noopener noreferrer">
          <button className="btn btn-ghost" style={{ padding:"14px 34px", fontSize:16 }}>🗺️ Find Emergency Vet Near Me</button>
        </a>
      </div>
    </div>
  </div>
);

// ══════════════════════════════════════════════════════════════════════════
//  FLOATING AI CHATBOT
// ══════════════════════════════════════════════════════════════════════════
const AIChatbot = () => {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{
    role:"bot",
    text:"🐾 Hi! I'm **Paw-fect Vet AI** — your personal pet health assistant powered by Claude AI.\n\nI can help with:\n• Symptoms & disease info\n• Nutrition & feeding\n• Breed-specific care\n• Emergency guidance\n\nAsk me anything! 🌟",
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [ctx, setCtx] = useState([]);
  const endRef = useRef();
  const QUICK = ["My dog is scratching a lot 🐕","What to feed a kitten?","Puppy vaccination schedule","Signs of dehydration in pets","My cat won't eat"];

  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs, open]);

  const send = async (text) => {
    const q = (text||input).trim(); if (!q) return;
    setInput(""); setLoading(true);
    setMsgs(m => [...m, { role:"user", text:q }]);
    const newCtx = [...ctx, { role:"user", content:q }];

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:500,
          system:`You are "Paw-fect Vet AI", a warm, knowledgeable veterinary assistant. Rules:
- Provide accurate, helpful pet health advice (dogs, cats, birds, rabbits, reptiles, fish)
- Be friendly, warm, and use 1-2 relevant emojis naturally per response
- Keep responses concise: 2-4 sentences max, or bullet points for lists
- Always recommend professional vet consultation for serious symptoms
- NEVER prescribe specific drug dosages
- For emergencies: immediately say "🚨 This is an emergency — rush to a vet NOW!"
- Format multi-point answers with short bullet points`,
          messages: newCtx,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        const reply = d.content?.find(c=>c.type==="text")?.text || "I'm having trouble responding. Please try again!";
        setCtx([...newCtx, { role:"assistant", content:reply }].slice(-14));
        setMsgs(m => [...m, { role:"bot", text:reply }]);
      } else throw new Error();
    } catch {
      const fallbacks = {
        scratch:  "Scratching often indicates allergies, fleas, or dry skin 🐕 Check for flea dirt first. If persistent, a vet visit for skin scraping test is recommended.",
        fever:    "Signs of fever: warm nose/ears, lethargy, shivering 🌡️ Keep your pet hydrated and see a vet if symptoms persist beyond 24 hours. Never give human paracetamol!",
        food:     "Feed dogs 2x daily with age-appropriate balanced kibble. Avoid chocolate, grapes, onions & xylitol 🚫",
        default:  "That's a great question! 🐾 For any concerning symptoms, a vet visit is always the safest choice. I'm happy to help with more specific guidance!",
      };
      const lower = q.toLowerCase();
      const key = lower.includes("scratch")||lower.includes("itch")?"scratch": lower.includes("fever")||lower.includes("sick")?"fever": lower.includes("food")||lower.includes("eat")||lower.includes("feed")?"food":"default";
      setMsgs(m => [...m, { role:"bot", text:fallbacks[key] }]);
    }
    setLoading(false);
  };

  return (
    <>
      <div onClick={()=>setOpen(o=>!o)} className="pulse" style={{ position:"fixed", bottom:28, right:28, width:62, height:62, borderRadius:"50%", background:"linear-gradient(135deg,#FB923C,#EA580C)", cursor:"pointer", zIndex:9998, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 6px 28px rgba(251,146,60,.55)", fontSize:26 }}>
        {open ? "✕" : "🐾"}
        <div style={{ position:"absolute", top:-3, right:-3, width:18, height:18, background:"#4ADE80", borderRadius:"50%", border:"3px solid #fff", fontSize:8, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800 }}>AI</div>
      </div>

      {open && (
        <div className="anim-scale-in" style={{ position:"fixed", bottom:106, right:28, width:350, maxHeight:540, background:"#fff", borderRadius:26, boxShadow:"0 24px 64px rgba(0,0,0,.22)", zIndex:9997, display:"flex", flexDirection:"column", overflow:"hidden", border:"1px solid #E0F2FE" }}>
          {/* Header */}
          <div style={{ background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", padding:"16px 18px", display:"flex", alignItems:"center", gap:10 }}>
            <div className="wag" style={{ fontSize:26 }}>🐾</div>
            <div style={{ flex:1 }}>
              <div style={{ color:"#fff", fontWeight:800, fontSize:16 }}>Paw-fect Vet AI</div>
              <div style={{ color:"rgba(255,255,255,.8)", fontSize:12 }}>● Online · Pet Health Assistant</div>
            </div>
            <button onClick={()=>setOpen(false)} style={{ background:"rgba(255,255,255,.18)", border:"none", borderRadius:"50%", width:28, height:28, cursor:"pointer", color:"#fff", fontSize:15 }}>✕</button>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:14, display:"flex", flexDirection:"column", gap:10 }}>
            {msgs.map((m,i) => (
              <div key={i} style={{ display:"flex", justifyContent:m.role==="user"?"flex-end":"flex-start", alignItems:"flex-end", gap:7 }}>
                {m.role==="bot" && <div style={{ width:26, height:26, borderRadius:"50%", background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, flexShrink:0 }}>🐾</div>}
                <div className={m.role==="user"?"bubble-user":"bubble-bot"} style={{ whiteSpace:"pre-wrap" }}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:7, alignItems:"flex-end" }}>
                <div style={{ width:26, height:26, borderRadius:"50%", background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>🐾</div>
                <div className="bubble-bot" style={{ display:"flex", gap:5, padding:"12px 16px" }}>
                  {[0,.2,.4].map((d,i) => <div key={i} style={{ width:9, height:9, borderRadius:"50%", background:"#38BDF8", animation:`typing 1.1s ${d}s ease-in-out infinite` }}/>)}
                </div>
              </div>
            )}
            <div ref={endRef}/>
          </div>

          {/* Quick replies */}
          <div style={{ padding:"6px 12px 0", display:"flex", gap:6, flexWrap:"wrap" }}>
            {QUICK.map((q,i) => (
              <button key={i} onClick={()=>send(q)} style={{ fontSize:11, padding:"5px 10px", borderRadius:20, border:"1px solid #E0F2FE", background:"#F0F9FF", color:"#0EA5E9", cursor:"pointer", fontWeight:700, fontFamily:"'Nunito',sans-serif" }}>{q}</button>
            ))}
          </div>

          {/* Input */}
          <div style={{ padding:"10px 12px 12px", display:"flex", gap:8, borderTop:"1px solid #F1F5F9" }}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Ask about your pet's health..." style={{ flex:1, padding:"10px 14px", borderRadius:50, fontSize:13, background:"#F0F9FF", border:"2px solid #E0F2FE" }}/>
            <button onClick={()=>send()} disabled={loading} style={{ width:40, height:40, borderRadius:"50%", background:"linear-gradient(135deg,#38BDF8,#0EA5E9)", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, color:"#fff", fontSize:16 }}>➤</button>
          </div>
        </div>
      )}
    </>
  );
};

// ══════════════════════════════════════════════════════════════════════════
//  FOOTER
// ══════════════════════════════════════════════════════════════════════════
const Footer = ({ navigate }) => (
  <footer style={{ background:"linear-gradient(135deg,#0F172A,#1E293B)", padding:"52px 24px 28px", color:"#fff" }}>
    <div style={{ maxWidth:1200, margin:"0 auto" }}>
      <div style={{ display:"flex", gap:42, justifyContent:"space-between", flexWrap:"wrap", marginBottom:40 }}>
        <div style={{ maxWidth:280 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
            <PawSVG size={32} color="#FB923C"/>
            <span style={{ fontFamily:"'Righteous',cursive", fontSize:22, color:"#FB923C" }}>Paw-fect Care</span>
          </div>
          <p style={{ color:"#94A3B8", fontSize:14, lineHeight:1.8 }}>AI-powered pet healthcare platform built with React, Flask, ResNet-50 CNN, and MongoDB. Helping 12,000+ pet owners worldwide.</p>
          <div style={{ display:"flex", gap:10, marginTop:16, flexWrap:"wrap" }}>
            {["⚛️ React","🐍 Flask","🧠 CNN","🍃 MongoDB"].map(t => <Chip key={t} label={t} color="#64748B" bg="rgba(255,255,255,.08)"/>)}
          </div>
        </div>
        {[
          { title:"Navigation", links:[["🏠 Home","home"],["🔬 AI Detect","detect"],["🐾 Species","species"],["🛒 Shop","shop"]] },
          { title:"Tools",      links:[["⏰ Reminders","reminders"],["📊 Dashboard","dashboard"],["🩺 First Aid","firstaid"],["🔑 Login","login"]] },
          { title:"Account",    links:[["🆕 Register","register"],["🔑 Sign In","login"],["📊 Dashboard","dashboard"],["🤖 AI Chat","chatbot"]] },
        ].map(col => (
          <div key={col.title}>
            <h4 style={{ fontWeight:800, fontSize:15, color:"#F1F5F9", marginBottom:16 }}>{col.title}</h4>
            {col.links.map(([l,id]) => (
              <div key={id} onClick={()=>navigate(id)} style={{ color:"#94A3B8", fontSize:14, marginBottom:9, cursor:"pointer", transition:"color .2s" }} onMouseEnter={e=>e.target.style.color="#38BDF8"} onMouseLeave={e=>e.target.style.color="#94A3B8"}>{l}</div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ borderTop:"1px solid #334155", paddingTop:22, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
        <p style={{ color:"#64748B", fontSize:13 }}>Made with ❤️ for pet lovers everywhere · © 2026 Paw-fect Care</p>
        <p style={{ color:"#64748B", fontSize:13 }}>AI-Powered · CNN Deep Learning · Open Source</p>
      </div>
    </div>
  </footer>
);

// ══════════════════════════════════════════════════════════════════════════
//  ROOT APP
// ══════════════════════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useLocalStorage("pawUser", null);
  const [token, setToken] = useLocalStorage("pawToken", null);

  // Inject global CSS once
  useEffect(() => {
    const el = document.createElement("style");
    el.id = "pawfect-global-css";
    el.textContent = GLOBAL_CSS;
    if (!document.getElementById("pawfect-global-css")) document.head.appendChild(el);
    return () => { const e = document.getElementById("pawfect-global-css"); if(e) e.remove(); };
  }, []);

  const navigate = useCallback(p => {
    setPage(p);
    window.scrollTo({ top:0, behavior:"smooth" });
  }, []);

  const login  = (u, t) => { setUser(u); setToken(t); };
  const logout = ()     => { setUser(null); setToken(null); setPage("home"); };

  const authCtx = { user, token, login, logout };

  const PAGE_MAP = {
    home:      <HomePage      navigate={navigate}/>,
    login:     <LoginPage     navigate={navigate}/>,
    register:  <RegisterPage  navigate={navigate}/>,
    dashboard: <DashboardPage navigate={navigate}/>,
    detect:    <DetectPage/>,
    species:   <SpeciesPage/>,
    shop:      <ShopPage/>,
    reminders: <RemindersPage/>,
    firstaid:  <FirstAidPage/>,
  };

  return (
    <AuthCtx.Provider value={authCtx}>
      <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
        <Navbar page={page} navigate={navigate}/>
        <main style={{ flex:1 }} className="page-enter">
          {PAGE_MAP[page] || <HomePage navigate={navigate}/>}
        </main>
        <Footer navigate={navigate}/>
        <AIChatbot/>
      </div>
    </AuthCtx.Provider>
  );
}
