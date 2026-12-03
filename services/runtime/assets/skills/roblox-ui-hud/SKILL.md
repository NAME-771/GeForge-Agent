---
name: roblox-ui-hud
description: Responsive Roblox ScreenGui HUDs, shop/inventory modals, TweenService transitions, UIStroke/UICorner styling, and mobile-safe layout.
suite: roblox-game-dev
profiles: [kitsune, gemini_4_hydrogen]
---

# Roblox UI & HUD Design

## Layout & Scaling Rules
- Always set `ScreenGui.ResetOnSpawn = false` for persistent HUDs, shops, and notifications (`IgnoreGuiInset = true` for top bars/backdrops).
- Use `Scale` (`UDim2.fromScale`) for container positioning/sizing paired with `UIAspectRatioConstraint`, `UIPadding`, `UIListLayout` / `UIGridLayout`, and `UISizeConstraint` so layouts remain crisp on 16:9 desktop, ultrawide, and mobile screens.
- Apply `UICorner`, `UIStroke`, and `UIGradient` for modern card depth and high-contrast typography (`GothamBold` / `BuilderSans` style hierarchy).

## Interactive Polish
- Animate button hover/press scale and modal open/close using `TweenService` (`Quad` / `Back` easing).
- Bind shop/inventory/settings buttons to shared client state modules and remote requests with loading/disabled states to prevent double-clicks.
- Never overlap core Roblox topbar controls (`TopBarInset` safe margins on top-left and top-right).
