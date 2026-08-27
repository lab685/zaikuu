# Testing Local Backends from a Phone

How to reach any server running on your laptop (Supabase local, a dotNET API, Node, anything) from a real phone — with the full networking explanation of *why* it works, why the obvious attempts fail, and a reusable recipe.

**Diagram:** [`local-network-testing.png`](./assets/local-network-testing.png) (rendered) · [`local-network-testing.excalidraw`](./assets/local-network-testing.excalidraw) (editable)

![Network diagram](./assets/local-network-testing.png)

---

## Table of contents

1. [The problem](#1-the-problem)
2. [The engineering: why the failures happened](#2-the-engineering-why-the-failures-happened)
3. [Why the USB-tether adapter IP worked](#3-why-the-usb-tether-adapter-ip-worked)
4. [The rule of three](#4-the-rule-of-three)
5. [Generic recipe: expose ANY local service to a phone](#5-generic-recipe-expose-any-local-service-to-a-phone)
6. [dotNET-specific walkthrough](#6-dotnet-specific-walkthrough)
7. [How this maps to ZaiKuu](#7-how-this-maps-to-zaikuu)
8. [Troubleshooting table](#8-troubleshooting-table)

---

## 1. The problem

You're building an app on your laptop. The backend runs locally (`localhost:PORT`). The Expo app / mobile client runs on your **physical phone**. You point the app at `localhost` or `127.0.0.1` and... nothing. The network inspector shows zero requests. Nothing errors in any useful way.

What actually happened in this project (real values from the debugging session):

| Attempt | URL used | Result |
|---|---|---|
| 1 | `http://127.0.0.1:54321` | Empty network tab, no requests visible |
| 2 | `http://192.168.138.92:54321` (laptop's Wi-Fi IP) | Requests time out |
| 3 | `http://10.35.61.247:54321` (laptop's USB-tether adapter IP) | **Works — 200 OK** |

## 2. The engineering: why the failures happened

### 2.1 IP addresses belong to network *interfaces*, not to computers

A machine doesn't "have an IP". Each **network interface** (every physical NIC, Wi-Fi card, USB adapter, or virtual switch) has its own address. During the session, the laptop had four:

```
> ipconfig

vEthernet (WSL) .......... 172.24.208.1    Hyper-V/WSL virtual switch (VMs only)
Ethernet 3 ............... 192.168.56.1    VirtualBox host-only adapter
Ethernet 2 ............... 10.35.61.247    USB tethering link to the phone
Wi-Fi .................... 192.168.138.92  Local Wi-Fi LAN
```

All four are *the same laptop*. A client can only reach the laptop via an interface whose network the client has a **route** to.

### 2.2 `127.0.0.1` is a mirror, not a door

`127.0.0.1` (loopback / `localhost`) is a virtual interface that never leaves the machine. Every device has its own:

- On the **laptop**, `127.0.0.1:54321` = the laptop's own Supabase. ✅
- On the **phone**, `127.0.0.1:54321` = the *phone itself*, port 54321. Nothing listens there → the OS refuses the TCP connection **instantly**, before any HTTP exchange happens.

This is exactly why the React Native DevTools network tab was **empty**: the inspector logs HTTP requests/responses. A connection refused at the TCP layer never becomes an HTTP request, so there is nothing to show. (Watch the Metro/console logs instead — you'll see `Network request failed` there.)

### 2.3 The Wi-Fi IP failed because there was no route

`192.168.138.92` is a valid door into the laptop — but only from inside the Wi-Fi network (`192.168.138.x`). At the time, the phone was on **mobile data** (it was tethering its connection *to* the laptop over USB). The phone had no route to the `192.168.138.x` subnet, so packets had nowhere to go and the request hung until timeout.

Private ranges (`192.168.x.x`, `10.x.x.x`, `172.16–31.x.x` — RFC 1918) are only reachable inside the network that assigns them. They are not routable from the internet or from other networks.

## 3. Why the USB-tether adapter IP worked

USB tethering does more than "share internet". When you enable it, Android exposes an **RNDIS/NCM network device over the USB cable**. Windows installs it as a real NIC (that's the "Ethernet 2" adapter). The result is a tiny **two-device network running through the cable**:

```
Phone [10.35.61.x] ←──── USB cable (RNDIS link) ────→ Laptop [10.35.61.247]
```

Both ends have addresses on the same `10.35.61.x` subnet, so the phone has a **direct route** to the laptop. When the app requested `http://10.35.61.247:54321`, packets physically traveled over the wire.

On the laptop side, two more things had to be true:

1. **The server listens on all interfaces.** Supabase local's API gateway (Kong) runs in Docker and is published as `0.0.0.0:54321->8000/tcp`. `0.0.0.0` means "accept connections arriving on *any* interface" — USB, Wi-Fi, loopback, everything. Docker then forwards each connection into the container's port 8000. If it had been bound to `127.0.0.1` only, no external device could ever connect, right IP or not.
2. **Windows Firewall allows the port.** Inbound connections from other devices must be permitted for the active network profile (Public/Private). Docker Desktop usually handles this, but it's the #1 silent blocker when things "work on the server machine but not from the phone".

And a nice bonus: USB tethering is arguably the **best** way to test from a phone — no Wi-Fi dependency, low latency, stable, and the phone's own internet connection keeps working.

## 4. The rule of three

Memorize this. Every "can't reach my local server from my device" problem is one of these three:

| # | Rule | Failure symptom |
|---|------|-----------------|
| 1 | **ROUTE** — client and server must share a subnet (or have a route between them) | Timeout, or nothing at all in network inspectors |
| 2 | **BIND** — the server must listen on `0.0.0.0` (or the specific adapter IP), never only on `127.0.0.1`/`localhost` | Works on the laptop, "connection refused" from other devices |
| 3 | **FIREWALL** — the OS must allow inbound traffic on that port for the active network profile | Works with firewall off, times out with it on |

## 5. Generic recipe: expose ANY local service to a phone

Works identically for Supabase local, dotNET, Node/Express, Flask, Vite, anything:

**Step 1 — Find the adapter IP that faces your phone.**

```powershell
ipconfig
```

Pick the interface that shares a network with the phone:
- Phone on the same **Wi-Fi** → the Wi-Fi adapter's IPv4 (e.g. `192.168.1.20`)
- **USB tethering** → the adapter Windows created for the tether (often named "Ethernet 2", commonly a `10.x` address)
- **Android emulator** → special case: use `10.0.2.2` (the emulator's alias for the host), regardless of IPs
- **iOS simulator** → `127.0.0.1` works (the simulator shares the Mac's network)

**Step 2 — Make the server listen on all interfaces.**
Bind to `0.0.0.0` / `*` / `+` (framework-specific, see §6) — not `localhost`.

**Step 3 — Allow the port through the firewall** (one-time per port):

```powershell
# Run PowerShell as Administrator
netsh advfirewall firewall add rule name="Dev Port 5000" dir=in action=allow protocol=TCP localport=5000
```

(Or use `New-NetFirewallRule -DisplayName "Dev Port 5000" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5000`.)

**Step 4 — Verify from the phone before touching app code.**
Open `http://<adapter-ip>:<port>/` in the **phone's browser**. If you see a response (even a 404 page), routing + binding + firewall are all good. This isolates network problems from app problems.

**Step 5 — Configure the client app** with `http://<adapter-ip>:<port>` and run it.

> ⚠️ DHCP caveat: adapter IPs can change when you switch networks or reboot your router. If it suddenly stops working, re-run `ipconfig` — this is a one-line config change.

## 6. dotNET-specific walkthrough

For an ASP.NET Core Web API (`dotnet run` style project):

**1. Bind to all interfaces.** By default Kestrel listens on `http://localhost:5000` — rule 2 violated. Fix in `Properties/launchSettings.json`:

```json
{
  "profiles": {
    "http": {
      "commandName": "Project",
      "applicationUrl": "http://*:5000",
      "environmentVariables": { "ASPNETCORE_ENVIRONMENT": "Development" }
    }
  }
}
```

`*` (or `+`) means "every interface". Alternatives:

```bash
dotnet run --urls "http://*:5000"          # one-off
```
```csharp
// or in Program.cs
builder.WebHost.UseUrls("http://*:5000");
```

> Note: `launchSettings.json` is only used by `dotnet run` / IDE launches — not by `dotnet <dll>` after publish. For published builds use the `--urls` flag or `ASPNETCORE_URLS=http://*:5000`.

**2. Firewall rule** (Step 3 above) for port 5000.

**3. Verify** `http://<adapter-ip>:5000/swagger` (or any endpoint) from the phone's browser.

**4. CORS — only if a web frontend (browser JS) calls the API.** Native mobile apps (Expo/React Native, Android, iOS) are **not** subject to CORS, so no configuration is needed for them. If you also test a web client from a different origin:

```csharp
builder.Services.AddCors(o => o.AddPolicy("dev", p => p
    .AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));
app.UseCors("dev");
```

**5. HTTPS note:** a self-signed dev cert will throw certificate errors on the phone. For quick testing use the `http://` endpoint. For real HTTPS testing: `dotnet dev-certs https --trust` covers the laptop; on the phone you'd need to install/export the dev cert — usually not worth it for local testing.

## 7. How this maps to ZaiKuu

- The local Supabase URL lives in **`config/database.ts`** (`DATABASES.local.url`). It's currently set to the USB-tether adapter IP (`http://10.35.61.247:54321`) so the physical phone works over the cable.
- Flip `ACTIVE_DB_ENV` between `"local"` / `"prod"` — Metro hot-reloads, no dev-server restart needed.
- EAS builds ignore that line and use `EXPO_PUBLIC_ACTIVE_ENV` from `eas.json` (development=local, preview/production=prod).
- If the tether/Wi-Fi IP changes after a network switch: `ipconfig` → update the one line in `config/database.ts`.
- Android emulator users: set the local URL to `http://10.0.2.2:54321` instead.

## 8. Troubleshooting table

| Symptom | Most likely cause | Fix |
|---|---|---|
| Network tab completely empty, instant failure | Client can't route at all (loopback URL, or no route) — TCP dies before HTTP | Use the adapter IP that shares a subnet with the phone (Rule 1) |
| Request hangs, then timeout | Route exists but firewall blocks the port (or wrong port) | Add firewall inbound rule (Rule 3); confirm the port |
| "Connection refused" in logs, works on the laptop itself | Server bound to `localhost` only | Rebind to `0.0.0.0` / `*` (Rule 2) |
| Works from phone browser, fails in the app | App still pointing at old URL, or app-level auth/TLS issue | Update client config; check console logs, not network tab |
| Worked yesterday, dead today | DHCP gave the laptop a different IP | Re-run `ipconfig`, update the one config line |
| Works over Wi-Fi, not over USB (or vice versa) | Different adapter IP per network | Use the IP of the interface currently linking phone↔laptop |
| Android emulator can't reach laptop | Using laptop's LAN IP or loopback | Emulators must use `10.0.2.2` |
| HTTPS certificate errors on phone | Self-signed dev cert not trusted by the phone | Test over `http://` locally, or properly install the dev cert |

---

*Last updated: 2026-08-26. Diagram source lives next to this doc; edit the `.excalidraw` in [excalidraw.com](https://excalidraw.com) and re-export the PNG.*
