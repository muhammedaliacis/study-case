import type { FC, SVGProps } from 'react';
import ArrowLeft from '@assets/icons/arrow-left.svg?react';
import ArrowRight from '@assets/icons/arrow-right.svg?react';
import Cart from '@assets/icons/cart.svg?react';
import Check from '@assets/icons/check.svg?react';
import ChevronDown from '@assets/icons/chevron-down.svg?react';
import ChevronUp from '@assets/icons/chevron-up.svg?react';
import Close from '@assets/icons/close.svg?react';
import Filter from '@assets/icons/filter.svg?react';
import Heart from '@assets/icons/heart.svg?react';
import Menu from '@assets/icons/menu.svg?react';
import Minus from '@assets/icons/minus.svg?react';
import Plus from '@assets/icons/plus.svg?react';
import Search from '@assets/icons/search.svg?react';
import Star from '@assets/icons/star.svg?react';
import Dashboard from '@assets/icons/dashboard.svg?react';
import Clock from '@assets/icons/clock.svg?react';
import List from '@assets/icons/list.svg?react';
import Users from '@assets/icons/users.svg?react';
import LogOut from '@assets/icons/log-out.svg?react';

export const icons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'cart': Cart,
  'check': Check,
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'close': Close,
  'filter': Filter,
  'heart': Heart,
  'menu': Menu,
  'minus': Minus,
  'plus': Plus,
  'search': Search,
  'star': Star,
  'dashboard': Dashboard,
  'clock': Clock,
  'list': List,
  'users': Users,
  'log-out': LogOut,
};