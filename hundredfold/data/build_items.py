"""Builds items.csv and ../docs/ITEM_LIST.md.  Run: python3 build_items.py"""
import csv, re, os
import items_source as S
HERE=os.path.dirname(os.path.abspath(__file__))
RN=dict(C="Common",U="Uncommon",R="Rare",E="Epic",M="Mythic",G="Golden")
MULT=dict(C=1,U=1.15,R=1.35,E=1.6,M=2.0,G=2.3)
STEPS=[1,25,50,75,100]
level=lambda f:max(1,round(100*(f/100)**.6))
power=lambda L:10+4*L
# hit size vs a sword, attacks per second
WT={"Sword":(1,1.6),"Greatsword":(2.1,.75),"Rapier":(.8,2.0),"Spear":(.95,1.65),"Daggers":(.55,2.9),"Sickles and scythe":(1.25,1.3),
"Axe and hammer":(1.7,.95),"Shield":(.6,1.5),"Bow":(1.3,1.2),"Longbow":(2.4,.65),"Crossbow":(1.65,.95),"Staff":(1.0,1.55),"Magic sword":(.95,1.6)}
IT={"Strings":(.42,3.6),"Winds":(.8,1.9),"Brass":(1.9,.8),"Drums":(1.45,1.05),"Bells":(2.9,.52)}
SILENT=1.25
FIXED={"Plain Tom":[],"The Quiet Mountain":[],"Honest Steel":[],"The Weight of It":[],"Miller's Regret":["Earthsplitter"],"Bandit's Apology":["Open Vein"],
"Three Sisters":["Three of a Kind","Tumble Shot"],"Voltgrass":["Storm Lance","Flashstep"],"Kilnheart":["Fireball","Meteor","Wall of Flame"],
"Whalebone Oath":["Never-Miss","Thornburst"],"Mooncalf":["Reap","Boomerang Moon","Harvest Moon"],"Azhrakar's Last Tooth":["Earthsplitter","Falling Tower"],
"The Hundredth Nail":["Sunder","Anvil Drop","Aftershock"],"Oriel's Promise":["Air Slash","Daybrand","Verdict"],"Shepherd's Crook":["Gale","Cyclone"],"Fold-Stone Shield":["Debt Repaid"]}
# armor: weight -> total set value; share per slot
AW=dict(Light=1.1,Medium=1.8,Heavy=2.8); SHARE=dict(Helmet=.2,Chestplate=.35,Gloves=.12,Legs=.2,Boots=.13)
PIECE=dict(Light=("Hood","Tunic","Wraps","Leggings","Shoes"),Medium=("Cap","Jerkin","Gloves","Trousers","Boots"),Heavy=("Helm","Breastplate","Gauntlets","Greaves","Sabatons"))
def pools():
    t=open(HERE+"/../docs/ABILITIES.md").read().split("<!-- ABILITIES:START -->")[1].split("<!-- ABILITIES:END -->")[0]
    d={}
    for sec in t.split("### ")[1:]:
        d[sec.split("\n")[0]]=list(re.findall(r"^\| (.+?) \| (?:Tap|Hold|Place) \|",sec,re.M))
    return d
P=pools(); EL=["fire","lightning","frost","wind","light","shadow"]; EM=["lightning","fire","frost","wind","light","shadow"]
rows=[]
FLOOR1="Minnow,Roach,Perch,Silver Bream,Mud Carp,River Trout,Spotted Pike,Glass Eel,Lantern Catfish,Bellfish,Chapel Cod,Stormfin,Moonfish,Old Tuppenny".split(",")
def lines(s): return [l for l in s.strip().split("\n") if l]
def spread(i,n,top=95): return 1 if i<2 else min(top,1+round((top-1)*(i/(n-1))**1.25))
# items that belong to a place or a Warden start dropping there
HOME={"Barrow":1,"Stormbirch":2,"Voltgrass":2,"Stormhide":2,"Velka":2,"Canyon":3,"Sexton":3,"Scorpion Tail":3,"Fenwitch":4,"Hydra's":4,"Marsh Strider":4,"Hammerdeep":5,"Ore-Heart":5,"Dwarven":5,
"Verdant":6,"Sanguira":6,"Cinderwalker":7,"Last Ember":7,"Hundred Isles":8,"Islander's":8,"Fathom":8,"Leviathan's Ring":8,"Whitewake":9,"Huntsman":9,"Emberhold":10,"Azhrakar":10,"Dragonlord":10,"Crown Splinter":10,
"Beekeeper":11,"Honeyfield":11,"Glassleaf":12,"Ithrael":12,"Last Archer":12,"Hedge Knight":13,"Sporeling":14,"Mushroom King":14,"Ferryman":15,"Moorwolf":16,"Moor-Mother":16,"Moorland":16,"Mantle of the Moor":16,"Lady Rue":18,"Sir Bramble":18,
"Scarecrow":19,"Heartwood Bow":20,"Drowned Admiral":22,"Drowned Choir":22,"Lantern Dancer":25,"Koto":25,"Reefheart":26,"Lighthouse":27,"Foghorn":27,"Kraken Rings":28,"Maroval":30,"Contractkeeper":31,"Kiln":33,"Potter":33,"Pharaoh":34,
"Orra":35,"Smith-Mother":35,"Forgeheart":35,"Conductor":38,"Pyraxis":40,"Snowblind":41,"Aurora":42,"Yeti":43,"Stonekin":44,"Thunderfoot":46,"Frozen War":47,"Both Sides":47,"Icemirror":48,"Halfway House":50,"Innkeeper":50,
"Clockwork":51,"Clocktower":51,"Paperlantern":52,"Rat Prince":53,"Prince's Teeth":53,"Librarian":54,"Miser":55,"Masquerade":56,"Masked Guest":56,"Host's Violin":56,"Undefeated":57,"Puppet's String":58,"Hand Above":58,
"Gravesong":61,"Ghostly":61,"Marrow":62,"Moth King":63,"Crowfield":64,"Ossuary":67,"Ossandra":70,"Prismatic":76,"Lady Luck":77,"Tally's Mark":80,"Auriel":81,"Featherfall":81,"Herald":82,"Gaoler":83,"Hekaton":85,"Titan's Tack":85,"Titanbound":85,
"Karrun":87,"Thunderhead":87,"Worldserpent":88,"Refuge":92,"Wardenslayer":95}
def add(name,cat,typ,r,floor,stat="",vals=None,speed="",ab=(),eff=""):
    if cat not in("Fish","Material","Skill book"):
        if r=="C": floor=1
        floor=next((f for k,f in HOME.items() if k in name),floor)
    L=level(floor); v=vals or [""]*5
    rows.append(dict(id="",name=name,category=cat,type=typ,rarity=RN[r],first_floor=floor,first_level=L,stat=stat,**{f"level_{s}":x for s,x in zip(STEPS,v)},
      attacks_per_second=speed,abilities="; ".join(f"{k}: {a}" for k,a in zip("B" if typ=="Shield" else "ZXCVB",ab)),effect=eff.strip(),base_price=round((8+3*L)*{"C":1,"U":2.5,"R":7,"E":20,"M":80,"G":400}[r]*{"Weapon":1,"Armor":.7,"Accessory":1.2,"Skill book":4}.get(cat,.35))))
for t,s in S.WEAPONS.items():
    L=lines(s)
    for i,l in enumerate(L):
        p=l.split(";"); el=p.pop(2) if t in("Staff","Magic sword","Instrument") else None
        n,r,eff=p; pool=P[t]
        if t=="Staff": k=EL.index(el)*3; pool=P[t][k:k+3]
        elif t=="Magic sword": k=EM.index(el)*2; pool=P[t][k:k+2]+P["Sword"][:3]
        elif t=="Instrument": k=list(IT).index(el)*3; pool=P[t][k:k+3]+P[t][15:]
        cnt={"C":int(i>0),"U":1,"R":1+i%2,"E":2+i%2,"M":3,"G":3}[r]
        if n in FIXED: ab=FIXED[n]
        else:
            o=0 if t in("Staff","Magic sword","Instrument") else i*3
            ab=[pool[(o+j*(1 if o==0 else 2))%len(pool)] for j in range(cnt)]; ab=list(dict.fromkeys(ab))
            if t=="Shield": ab=[pool[i%len(pool)]] if ab else []
            if t=="Instrument":  # rotate the family's moves; big instruments also get a party move
                fam=pool[:3]; fam=fam[i%3:]+fam[:i%3]; ab=fam[:min(cnt,2)]+([pool[3+i%3]] if cnt>2 else [])
        mult,sp=(IT[el] if t=="Instrument" else WT[t])
        silent=not ab
        if n=="The Quiet Mountain": mult,sp=2.6,.6
        v=[round(power(x)*MULT[r]*mult*(SILENT if silent else 1)) for x in STEPS]
        e=eff+(". " if eff and silent else "")+("Silent: 25% harder hits (included)" if silent else "")
        f=spread(i,len(L)); f=100 if r=="G" else f
        if n in("Shepherd's Crook","Fold-Stone Shield","Rook's Borrowed Sword"): f=1
        if n=="Azhrakar's Last Tooth": f=10
        add(n,"Weapon",t+(f" ({el})" if el else ""),r,f,"damage per light hit",v,sp,ab,e)
SL=lines(S.SETS)
for i,l in enumerate(SL):
    n,w,r,b3,b5=l.split("|"); f=100 if r=="G" else spread(i,len(SL)); f=1 if i<7 else f
    for (slot,sh),pn in zip(SHARE.items(),PIECE[w]):
        add(f"{n} {pn}","Armor",f"{slot} ({w})",r,f,"armor",[round(power(x)*MULT[r]*AW[w]*sh,1) for x in STEPS],eff=f"Set, 3 pieces: {b3}. All 5: {b5}")
UL=lines(S.UNIQUE_ARMOR)
for i,l in enumerate(UL):
    n,slot,r,e=l.split(";"); w="Heavy" if n in("The Empty Suit","Ironmoor Plate","Thornmail of the Hedge Knight","Phoenix Cuirass","Glacier Heart","Watchman's Helm","Greaves of the Undefeated") else "Medium"
    f={"C":1,"U":2,"R":4+i,"E":14+i*2,"M":30+i*2,"G":100}[r]
    add(n,"Armor",f"{slot} ({w})",r,f,"armor",[round(power(x)*MULT[r]*AW[w]*SHARE[slot]*(1.3 if n=="The Empty Suit" else 1),1) for x in STEPS],eff=e)
for t,s in (("Ring",S.RINGS),("Necklace",S.NECKLACES),("Cloak",S.CLOAKS),("Charm",S.CHARMS)):
    L=lines(s)
    for i,l in enumerate(L):
        n,r,e=l.split(";"); add(n,"Accessory",t,r,1 if n in("Bellwether Ring","Brannoch's Eye","Wool of the Last Lamb") else 100 if r=="G" else spread(i,len(L)),eff=e)
for i,l in enumerate(lines(S.BOOKS)):
    n,cd,e=l.split(";"); add(n,"Skill book","Skill book","M" if int(cd)>=120 else "E",100 if int(cd)==300 else 3+i*3,eff=f"{e} (cooldown {cd} s)")
for cat,s in (("Food",S.FOOD),("Potion",S.POTIONS),("Tool",S.TOOLS),("Ammunition",S.AMMO),("Scroll",S.SCROLLS),("Travel",S.TRAVEL),("Curio",S.CURIOS)):
    L=lines(s)
    for i,l in enumerate(L):
        n,r,e=l.split(";"); f={"C":1,"U":1+i//6,"R":3+i//2,"E":8+i,"M":25+i,"G":100}[r]
        add(n,cat,cat,r,f,eff=e or "Standard")
for w,s in S.FISH.items():
    L=s.split(",")
    for i,n in enumerate(L):
        q=i/(len(L)-1); r="M" if q==1 else "E" if q>.8 else "R" if q>.55 else "U" if q>.25 else "C"
        f={"Fresh water":1,"Lake and deep":1,"Storm":1 if i==0 else 2,"Swamp":4,"Cave":5,"Jungle":6,"Reef":8,"Open ocean":8,"Ice":9,"Lava":31,"Night and dead waters":61,"Sky and strange":71}[w]
        if f==1 and n not in FLOOR1: f=2
        add(n,"Fish",w,r,f,eff="Legendary. One riddle, one giant" if q==1 or n=="Old Tuppenny" else "Cook, sell, mount or use as bait")
for k,s in S.MATERIALS.items():
    L=s.split(",")
    for i,n in enumerate(L):
        q=i/(len(L)-1); r="M" if q>.93 else "E" if q>.7 else "R" if q>.4 else "U" if q>.15 else "C"
        add(n,"Material",k,r,spread(i,len(L)),eff="Crafting")
names=[r["name"] for r in rows]; dup={n for n in names if names.count(n)>1}; assert not dup,dup
for i,r in enumerate(rows,1): r["id"]=f"HF{i:04d}"
with open(HERE+"/items.csv","w",newline="") as f:
    w=csv.DictWriter(f,rows[0].keys()); w.writeheader(); w.writerows(rows)
with open(HERE+"/../docs/ITEM_LIST.md","w") as f:
    f.write(f"# HUNDREDFOLD: All {len(rows)} Items\n\nMade by `data/build_items.py`. Do not edit by hand. Full stats are in `data/items.csv`, which opens in Excel or Google Sheets.\n")
    for c in dict.fromkeys(r["category"] for r in rows):
        R=[r for r in rows if r["category"]==c]; f.write(f"\n## {c} ({len(R)})\n\n")
        st=c in("Weapon","Armor")
        f.write("| Item | Kind | Rarity | Floor |"+(" Level 1 | Level 50 | Level 100 |" if st else "")+(" Abilities |" if c=="Weapon" else "")+" What it does |\n"+"| --- "*(5+3*st+(c=="Weapon"))+"|\n")
        for r in R: f.write(f"| {r['name']} | {r['type']} | {r['rarity']} | {r['first_floor']}+ |"+(f" {r['level_1']} | {r['level_50']} | {r['level_100']} |" if st else "")+(f" {r['abilities'] or 'None'} |" if c=="Weapon" else "")+f" {r['effect']} |\n")
if __name__=="__main__":
    from collections import Counter
    print(len(rows),dict(Counter(r["category"] for r in rows)),dict(Counter(r["rarity"] for r in rows)))
