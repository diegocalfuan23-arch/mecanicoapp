import type { ComponentProps } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AlertCircleIcon,
  BubbleChatIcon,
  Calendar03Icon,
  CallIcon,
  Cancel01Icon,
  Loading03Icon,
  Menu01Icon,
  Notification03Icon,
  PlayIcon as Play,
  PlusSignIcon,
  ReloadIcon,
  SentIcon,
  SmartPhone01Icon,
  StarIcon as Star,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

type Dibujo = ComponentProps<typeof HugeiconsIcon>["icon"];
type Props = Omit<ComponentProps<typeof HugeiconsIcon>, "icon">;

/** Deja cada ícono como componente, decorativo por defecto. */
const crear = (icon: Dibujo) =>
  function Icono(props: Props) {
    return <HugeiconsIcon icon={icon} aria-hidden strokeWidth={1.8} {...props} />;
  };

export const AlertaIcono = crear(AlertCircleIcon);
export const CalendarioIcono = crear(Calendar03Icon);
export const CampanaIcono = crear(Notification03Icon);
export const CelularIcono = crear(SmartPhone01Icon);
export const CerrarIcono = crear(Cancel01Icon);
export const CheckIcono = crear(Tick02Icon);
export const CargandoIcono = crear(Loading03Icon);
export const EnviarIcono = crear(SentIcon);
export const EstrellaIcono = crear(Star);
export const MasIcono = crear(PlusSignIcon);
export const MensajeIcono = crear(BubbleChatIcon);
export const MenuIcono = crear(Menu01Icon);
export const PlayIcono = crear(Play);
export const TelefonoIcono = crear(CallIcon);
export const VolverIcono = crear(ReloadIcon);
