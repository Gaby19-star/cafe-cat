import React from 'react';

interface SteamProps {
  delay?: string;
  dark?: boolean;
  style?: React.CSSProperties;
}

export const Steam: React.FC<SteamProps> = ({ delay = '0s', dark = false, style }) => {
  return (
    <span
      className={`steam ${dark ? 'steam-dark' : ''}`}
      style={{
        animationDelay: delay,
        ...style,
      }}
    />
  );
};
