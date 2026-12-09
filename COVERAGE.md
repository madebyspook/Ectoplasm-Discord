# Discord styling backlog

Outstanding styling and verification tasks in `src/main.scss` order. Remove items once resolved. Prerequisites identify states that need a specific fixture or permission.

## Application

- [ ] Verify solid, direct wallpaper URL, and macOS Vibrancy modes separately.

## Servers

- [ ] Verify a server tile with a naturally occurring numeric mention badge.

## Channels

- [ ] Compare muted and ordinary channel rows and check keyboard focus.
- [ ] Verify the invite dialog via the expanded channel header → Invite to Server in a fixture that can open it without generating an invite.

## Direct messages

- [ ] Check the badge on an existing unread DM and keyboard focus on a conversation row.
- [ ] Right-click a DM and inspect the pin, Apps, and server invite submenus where available.

## Friends

- [ ] Friends → Pending with an existing request. Check the count badge and request controls.
- [ ] Check the empty Add Friend form and hover a populated Active Now card.

## Members

- [ ] Verify keyboard focus on a member row and the alternate member list wrapper when it mounts.
- [ ] Member profile → View Full Profile → Activity. Check a profile with visible activity.

## Chat headers

- [ ] Check a header with a channel topic, channel type icons, and disabled and keyboard-focused actions.
- [ ] Pinned Messages in a channel with existing pins. Check Jump and the other pin row actions.

## Chat

- [ ] Compare mentioned and reply rows, including hover. Check user, role, and channel mention styling.
- [ ] Check message headings, link variants, OP badges, reply attachments, and system messages with existing examples.
- [ ] Check own-reaction styling and the Add Reaction picker. Inspect the Apps submenu on an existing message.
- [ ] Check chat gradients while typing and while scrolled away, plus the unread cap, new-messages bar, and jump-to-present control.
- [ ] Check link embeds, BetterDiscord add-on cards, blockquotes, and the winner and percentage fill on an ended poll.

## Composer

- [ ] More message options → Schedule Message → Time. Check selected and disabled options with the keyboard.
- [ ] In an existing schedule’s management view, check the overflow menu for a separate Custom Duration action.
- [ ] Check reply and mention autocomplete, announcement Follow, attachment controls including destructive hover and focus, and audio controls. Use existing content or unsent drafts.
- [ ] In a server with unfinished guide tasks, inspect the black Next bar above the composer.

## Forums

- [ ] Sort & View → Gallery in a suitable forum. Check gallery cards and keyboard focus. Use a forum with no matching posts for the empty state.
- [ ] Open a post and scroll to its compact header. Check reaction counts, the reaction picker, search, and the matching-posts shortcut while drafting.
- [ ] Find a post that opens beside the forum list. Use Collapsible UI’s Forum Popout control, then move to the right edge and back into the list. Compare the temporary reveal and pinned states.

## Forum edit

- [ ] With channel-management permission, right-click a forum → Edit Channel → Overview or Permissions. Check the wallpaper and panel surfaces, form copy and fields, dropdowns, tag controls, and sidebar and destructive hover and focus states.

## Voice

- [ ] In an existing call, check participant names, speaking indicators, and connected-only controls and popovers.
- [ ] Voice channel row → Open Chat in a channel that shows a notice. Check the notice surface.

## Search

- [ ] Server search → Has or Mentions. Hover an inline value suggestion. In More Filters, check date mode, channel, sender, and mention options.
- [ ] Check result cards and the empty results state with suitable queries.

## Settings

- [ ] From a manageable channel, open Edit Channel to check the settings layer. See also Forum edit.
- [ ] Find the keyboard shortcuts group and check its controls with pointer hover and keyboard focus.

## Popovers

- [ ] Window toolbar → Inbox. Check tabs other than Mentions, entry actions, and empty states.
- [ ] Channel toolbar → Threads in a populated channel. Check previews, count links, and connectors. Hover a child thread in the channel list that exposes a separate preview.
- [ ] Check message toolbar buttons other than More, including their tooltip text and carets.

## Browse channels

- [ ] Verify server guide card styling, hover, and keyboard focus in a server where the guide is available.
