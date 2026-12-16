/**
 * P2 Item options (phone flow §4.3) in three modes:
 *  - add  (/item/:menuItemId): P2-1 to P2-5, P2-7;
 *  - edit (/basket/:lineId/edit): P2-6 (and P3-4 "Change": the unavailable option cleared);
 *  - swap (/order/:orderId/swap/:itemId/:menuItemId): P2-8 to P2-12, P6-13 ("Swapping…"); P2-13 a
 *    refused swap closes swap mode back to P6, which shows P6-27, P6-28 or P6-29 (orderSessions.ts).
 * Availability updates live: an unavailable option can't be chosen (P2-2); a chosen one moves to
 * the first available option with a message (P2-3, U9); a single-choice group with nothing
 * available blocks adding (P2-4); the menu item itself going unavailable says so (P2-7).
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  CheckboxGroup,
  ItemStateTag,
  LoadingBlock,
  MinutesCountdown,
  PhonePage,
  QuantityStepper,
  RadioGroup,
  useFormat,
  type ChoiceOption,
} from '@levelbrew/design-system';
import {
  findMenuItem,
  minutesLeft,
  phoneCopy,
  phoneText,
  type Menu,
  type MenuItem,
  type OptionGroup,
  type OrderItem,
} from '@levelbrew/orders';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useStore } from '../lib/store.ts';
import {
  useBasket,
  useOrdersConfig,
  usePhone,
  useSavedOrders,
  useServerNow,
  useSyncState,
} from '../app/PhoneProvider.tsx';
import { addLine } from '../state/saved.ts';
import {
  choicesFromLine,
  costsMore,
  defaultChoices,
  emptySingleGroup,
  flatten,
  lineShown,
  optionAvailable,
  swapDefaultChoices,
  unitPriceOf,
} from '../state/menuModel.ts';
import {
  BackLink,
  ConnectionBannerView,
  ScreenHeading,
  connectionBanner,
  useOrderingBanner,
} from '../ui/parts.tsx';
import { useLink, useScreen } from '../ui/screen.tsx';

type Mode = 'add' | 'edit' | 'swap';

type Choices = Record<string, string[]>;

interface Moved {
  groupId: string;
  text: string;
}

function useItemForm(menu: Menu | null, item: MenuItem | undefined, init: () => Choices) {
  const [choices, setChoices] = useState<Choices | null>(null);
  // The defaults are fixed once the menu is there (adjusting state while rendering), so a default
  // that later becomes unavailable moves with the P2-3 message like any other choice.
  if (!choices && menu && item) setChoices(init());
  return [choices, setChoices] as const;
}

/** The time-left line for the item being swapped (P2-8, P2-11), counting on the server clock. */
export function TimeLeft({ orderItem, offline }: { orderItem: OrderItem; offline: boolean }) {
  const now = useServerNow(1000);
  const end = orderItem.choiceWindowEndsAt;
  if (!end) return null;
  const open = minutesLeft(end, now) > 0;
  return (
    <div className="flex flex-col gap-1 text-body text-text">
      {open ? (
        <MinutesCountdown endsAt={end} now={now} format="customer" />
      ) : offline ? (
        <span>{phoneCopy['countdown.offline_ended']}</span>
      ) : null}
      {open && offline ? (
        <span className="text-caption">{phoneCopy['countdown.offline']}</span>
      ) : null}
    </div>
  );
}

export function ItemScreen({ mode }: { mode: Mode }) {
  const params = useParams();
  const s = useSyncState();
  const { sessions } = usePhone();
  const f = useFormat();
  const navigate = useNavigate();
  const link = useLink();
  const config = useOrdersConfig();
  const [lines, setLines] = useBasket();
  const saved = useSavedOrders();
  const heading = useRef<HTMLHeadingElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const orderBanner = useOrderingBanner();

  const menu = s.menu;
  const line = mode === 'edit' ? lines.find((l) => l.id === params.lineId) : undefined;
  const menuItemId = mode === 'edit' ? line?.menuItemId : params.menuItemId;
  const item = menu && menuItemId ? findMenuItem(menu, menuItemId) : undefined;

  // Swap mode context
  const orderId = mode === 'swap' ? params.orderId! : null;
  const order = orderId ? s.orders[orderId] : undefined;
  const orderItem = order?.items.find((i) => i.id === params.itemId);
  const access = saved.find((o) => o.orderId === orderId);
  const sessionsState = useStore(sessions.store);
  const inFlight = orderId ? (sessionsState[orderId]?.inFlight ?? null) : null;
  const paid = orderItem?.unitPricePaid ?? 0;

  const [choices, setChoices] = useItemForm(menu, item, () =>
    !menu || !item
      ? {}
      : mode === 'edit' && line
        ? choicesFromLine(menu, item, line.optionIds, true)
        : mode === 'swap'
          ? swapDefaultChoices(menu, item, paid)
          : defaultChoices(menu, item),
  );
  const [quantity, setQuantity] = useState(() => (mode === 'edit' && line ? line.quantity : 1));
  const [moved, setMoved] = useState<Moved[]>([]);

  const title =
    mode === 'swap'
      ? item
        ? phoneText('title.item_swap', { 'menu item': item.name })
        : null
      : item
        ? phoneText('title.item', { 'menu item': item.name })
        : null;
  useScreen({ title, focus: () => heading.current });

  // A menu item that isn't on the menu (an old link): back to the menu.
  useEffect(() => {
    if (menu && menuItemId && !item) navigate('/', { replace: true });
  }, [menu, menuItemId, item, navigate]);

  useEffect(() => {
    if (mode !== 'swap' || !orderId) return;
    sessions.setActive({ orderId, screen: 'swap', itemId: params.itemId });
    return () => sessions.setActive(null);
  }, [mode, orderId, params.itemId, sessions]);

  // P2-3 / P2-2 live: a chosen option that became unavailable moves to the first available one.
  const lastMenu = useRef(menu);
  useEffect(() => {
    if (!menu || !item || !choices || lastMenu.current === menu) {
      lastMenu.current = menu;
      return;
    }
    lastMenu.current = menu;
    let changed = false;
    const next: Choices = { ...choices };
    const notes: Moved[] = [];
    for (const g of item.optionGroups) {
      const picked = choices[g.id] ?? [];
      const bad = picked.filter((id) => !optionAvailable(menu, id));
      if (!bad.length) continue;
      changed = true;
      if (g.kind === 'multiple') {
        next[g.id] = picked.filter((id) => optionAvailable(menu, id));
        continue;
      }
      const replacement = g.choices.find(
        (c) =>
          optionAvailable(menu, c.optionId) &&
          (mode !== 'swap' || !costsMore(item, next, g, c.optionId, paid)),
      );
      if (replacement) {
        next[g.id] = [replacement.optionId];
        const text = phoneText('item.option_moved', {
          'unavailable option': menu.options[bad[0]!]?.name ?? '',
          'new option': menu.options[replacement.optionId]?.name ?? '',
        });
        // P2-3: the message is a role="status" banner (polite, DS §9); not also sent to the region.
        notes.push({ groupId: g.id, text });
      }
    }
    if (changed) {
      setChoices(next);
      setMoved((m) => [...m.filter((x) => !notes.some((n) => n.groupId === x.groupId)), ...notes]);
    }
    // P2-7 (the menu item itself became unavailable while open) is announced by its own
    // role="status" banner below.
  }, [menu, item, choices, mode, paid, setChoices]);

  // Swap mode closes when the window ended, the item changed or the order was cancelled
  // (P2-10, P2-12, P6-N4); the order page shows the message.
  useEffect(() => {
    if (mode !== 'swap' || !order || inFlight) return;
    if (order.status === 'cancelled' || (orderItem && orderItem.state !== 'unavailable')) {
      // The window ended (S1) or the order was cancelled: the message takes focus on P6.
      // A swap that went through (here or in another tab) is just a screen change.
      if (order.status === 'cancelled' || orderItem?.state === 'item_refunded')
        sessions.requestOutcomeFocus(order.id);
      navigate(`/order/${encodeURIComponent(order.id)}`, { replace: true });
    }
  }, [mode, order, orderItem, inFlight, sessions, navigate]);

  const back =
    mode === 'add' ? (
      <BackLink to="/" label={phoneCopy['common.back.to_menu']} />
    ) : mode === 'edit' ? (
      <BackLink to="/basket" label={phoneCopy['common.back.to_basket']} />
    ) : (
      <BackLink
        to={`/order/${encodeURIComponent(orderId!)}/swap/${encodeURIComponent(params.itemId!)}`}
        label={phoneCopy['common.back.to_swaps']}
      />
    );

  const conn = connectionBanner(s);
  const banners =
    mode === 'swap' ? (
      conn ? (
        <ConnectionBannerView kind={conn} unreachableAsOffline />
      ) : undefined
    ) : (
      orderBanner
    );

  // Edit mode for a line that no longer exists (removed in another tab): back to the basket.
  if (mode === 'edit' && !line && s.loaded) {
    return (
      <PhonePage header={back}>
        <ScreenHeading ref={heading}>{phoneCopy['basket.heading']}</ScreenHeading>
        <ButtonLink variant="secondary" {...link('/basket')}>
          {phoneCopy['checkout.back_to_basket']}
        </ButtonLink>
      </PhonePage>
    );
  }

  if (!menu || !item || !choices || (mode === 'swap' && (!order || !orderItem))) {
    return (
      <PhonePage header={back} banners={banners}>
        <LoadingBlock label={phoneCopy['menu.loading']} />
      </PhonePage>
    );
  }

  const unit = unitPriceOf(item, choices);
  const total = unit * quantity;
  const emptyGroup = emptySingleGroup(menu, item);
  const itemGone = !item.available;
  const offline = conn !== null || s.status !== 'online';

  const groupOptions = (g: OptionGroup): ChoiceOption[] =>
    g.choices.map((c) => {
      const o = menu.options[c.optionId];
      const unavailable = !o?.available;
      const over =
        mode === 'swap' && !unavailable && costsMore(item, choices, g, c.optionId, paid)
          ? phoneCopy['blocked.swap_option_price']
          : undefined;
      return {
        value: c.optionId,
        label: o?.name ?? c.optionId,
        ...(c.price ? { secondary: `+${f.money(c.price)}` } : {}),
        ...(unavailable ? { unavailable: true } : {}),
        ...(over ? { blockedReason: over } : {}),
      };
    });

  const movedFor = (groupId: string): ReactNode => {
    const m = moved.find((x) => x.groupId === groupId);
    return m ? (
      <Banner tone="info" announce="status">
        {m.text}
      </Banner>
    ) : undefined;
  };

  const goneId = 'item-now-unavailable';
  const groupNoneId = 'item-group-none';
  const offlineReasonId = 'swap-offline-reason';
  let blockedReason: { id: string; text: string | null } | null = null;
  if (itemGone) blockedReason = { id: goneId, text: null };
  else if (emptyGroup)
    blockedReason = {
      id: groupNoneId,
      text: phoneText('item.group_none', { 'option group': emptyGroup.name.toLowerCase() }),
    };
  else if (mode === 'swap' && offline)
    blockedReason = { id: offlineReasonId, text: phoneCopy['blocked.swap_offline'] };

  const swapping = mode === 'swap' && inFlight?.action.type === 'choose_swap';

  const onPrimary = async () => {
    if (mode === 'add') {
      const optionIds = flatten(choices);
      const shown = lineShown(menu, { menuItemId: item.id, optionIds });
      setLines(
        addLine(
          lines,
          { menuItemId: item.id, optionIds, quantity, ...(shown ? { shown } : {}) },
          config.maxQuantity,
        ),
      );
      navigate('/', { state: { added: { quantity, name: item.name }, focusRow: item.id } });
    } else if (mode === 'edit' && line) {
      const optionIds = flatten(choices);
      const shown = lineShown(menu, { menuItemId: item.id, optionIds });
      setLines(
        lines.map((l) =>
          l.id === line.id ? { ...l, optionIds, quantity, ...(shown ? { shown } : {}) } : l,
        ),
      );
      navigate('/basket');
    } else if (mode === 'swap' && order && orderItem && access) {
      const r = await sessions.run(order.id, access, {
        type: 'choose_swap',
        itemId: orderItem.id,
        menuItemId: item.id,
        optionIds: flatten(choices),
      });
      if (r.kind === 'ok' || (r.kind === 'refused' && r.reason !== 'busy'))
        navigate(`/order/${encodeURIComponent(order.id)}`, { replace: true });
    }
  };

  const primaryLabel =
    mode === 'add'
      ? phoneCopy['item.add']
      : mode === 'edit'
        ? phoneCopy['item.update']
        : phoneText('action.swap_for', { 'menu item': item.name });

  const difference = mode === 'swap' && orderItem ? (paid - unit) * orderItem.quantity : 0;

  const bottomBar = (
    <>
      {mode === 'swap' ? (
        difference > 0 ? (
          <p className="text-body text-text">
            {phoneText('swap.difference', { amount: f.money(difference) })}
          </p>
        ) : null
      ) : (
        <p className="text-title font-bold text-text font-numeric">{f.money(total)}</p>
      )}
      <Button
        ref={primaryRef}
        variant="primary"
        fullWidth
        blocked={!!blockedReason}
        describedBy={blockedReason?.id}
        loading={swapping}
        loadingLabel={phoneCopy['swap.in_progress']}
        onClick={onPrimary}
      >
        {primaryLabel}
      </Button>
      {blockedReason?.text ? (
        <BlockedReason id={blockedReason.id}>{blockedReason.text}</BlockedReason>
      ) : null}
    </>
  );

  return (
    <PhonePage header={back} banners={banners} bottomBar={bottomBar}>
      <div className="flex flex-col gap-2">
        <ScreenHeading ref={heading}>
          {mode === 'swap'
            ? phoneText('swap.heading_mode', { 'menu item': item.name })
            : phoneText('item.heading', { 'menu item': item.name })}
        </ScreenHeading>
        {itemGone ? (
          <div>
            <ItemStateTag state="unavailable" />
          </div>
        ) : null}
        {mode === 'swap' && orderItem ? <TimeLeft orderItem={orderItem} offline={offline} /> : null}
      </div>
      {itemGone ? (
        <Banner
          tone="warning"
          announce="status"
          id={goneId}
          actions={
            mode === 'swap' ? undefined : (
              <ButtonLink variant="secondary" {...link(mode === 'edit' ? '/basket' : '/')}>
                {mode === 'edit'
                  ? phoneCopy['checkout.back_to_basket']
                  : phoneCopy['common.back_to_menu']}
              </ButtonLink>
            )
          }
        >
          {phoneText('item.now_unavailable', { 'menu item': item.name })}
        </Banner>
      ) : null}
      {mode === 'swap' && orderItem ? (
        <p className="text-label font-semibold text-text">
          {phoneText('swap.quantity', { quantity: orderItem.quantity })}
        </p>
      ) : null}
      {item.optionGroups.map((g) =>
        g.kind === 'single' ? (
          <RadioGroup
            key={g.id}
            name={g.id}
            legend={g.name}
            options={groupOptions(g)}
            value={choices[g.id]?.[0] ?? null}
            message={movedFor(g.id)}
            onChange={(v) => setChoices({ ...choices, [g.id]: [v] })}
          />
        ) : (
          <CheckboxGroup
            key={g.id}
            name={g.id}
            legend={g.name}
            options={groupOptions(g)}
            values={choices[g.id] ?? []}
            message={movedFor(g.id)}
            onChange={(v) => setChoices({ ...choices, [g.id]: v })}
          />
        ),
      )}
      {mode === 'swap' ? null : (
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={config.minQuantity}
          max={config.maxQuantity}
          mode={mode === 'edit' ? 'edit' : 'add'}
        />
      )}
    </PhonePage>
  );
}
