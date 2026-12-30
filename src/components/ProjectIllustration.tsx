import { useId } from 'react';
import type { ProjectItem } from '../content/siteContent';

interface ProjectIllustrationProps {
  id: ProjectItem['illustration'];
}

export function ProjectIllustration({ id }: ProjectIllustrationProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `${uid}-grad-${id}`;
  const clipId = `${uid}-clip-${id}`;

  switch (id) {
    case 1:
      return (
        <svg viewBox="0 0 640 400" className="project-illustration-svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gradId}>
              <stop stopColor="#06B6D4" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <g fill="var(--ip)" stroke="var(--il)">
            <rect x="40" y="36" width="170" height="156" rx="20" />
            <rect x="226" y="36" width="240" height="156" rx="20" />
            <rect x="482" y="36" width="118" height="156" rx="20" />
            <rect x="40" y="208" width="118" height="156" rx="20" />
            <rect x="174" y="208" width="170" height="156" rx="20" />
            <rect x="360" y="208" width="240" height="156" rx="20" />
          </g>
          <text
            x="125"
            y="138"
            fontSize="68"
            fontWeight="600"
            textAnchor="middle"
            fill="var(--it)"
          >
            Aa
          </text>
          <rect
            x="276"
            y="88"
            width="140"
            height="52"
            rx="26"
            fill={`url(#${gradId})`}
          />
          <rect x="314" y="110" width="64" height="8" rx="4" fill="#fff" />
          <path
            d="M262 74h168v80H262z"
            fill="none"
            stroke="#06B6D4"
            strokeWidth="1.5"
          />
          <g fill="var(--ip)" stroke="#06B6D4" strokeWidth="1.5">
            <path d="M258 70h8v8h-8zM426 70h8v8h-8zM258 150h8v8h-8zM426 150h8v8h-8z" />
          </g>
          <rect
            x="511"
            y="74"
            width="60"
            height="32"
            rx="16"
            fill={`url(#${gradId})`}
          />
          <circle cx="555" cy="90" r="12" fill="#fff" />
          <rect x="511" y="122" width="60" height="32" rx="16" fill="var(--ik)" />
          <circle cx="527" cy="138" r="12" fill="var(--ip)" />
          <circle cx="78" cy="262" r="17" fill="#06B6D4" />
          <circle cx="120" cy="262" r="17" fill="#3B82F6" />
          <circle cx="78" cy="308" r="17" fill="#C93C4B" />
          <circle cx="120" cy="308" r="17" fill="var(--it)" />
          <path
            d="M202 252h114"
            stroke="var(--ik)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M202 252h66"
            stroke="#3B82F6"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle
            cx="268"
            cy="252"
            r="12"
            fill="#fff"
            stroke="#3B82F6"
            strokeWidth="3"
          />
          <rect x="202" y="290" width="30" height="30" rx="9" fill="#3B82F6" />
          <path
            d="m210 305 5 5 9-10"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="259"
            cy="305"
            r="14"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="3"
          />
          <circle cx="259" cy="305" r="6" fill="#3B82F6" />
          <circle
            cx="302"
            cy="305"
            r="14"
            fill="none"
            stroke="var(--ik)"
            strokeWidth="3"
          />
          <rect
            x="388"
            y="236"
            width="184"
            height="44"
            rx="12"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
          />
          <path d="M406 248v20" stroke="var(--it)" strokeWidth="2" />
          <g fill="var(--ik)">
            <rect x="414" y="254" width="70" height="8" rx="4" />
            <rect x="388" y="300" width="84" height="36" rx="18" />
            <rect x="488" y="300" width="84" height="36" rx="18" />
          </g>
        </svg>
      );

    case 2:
      return (
        <svg viewBox="0 0 640 400" className="project-illustration-svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gradId} y2="1">
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <g fill="var(--ip)" stroke="var(--il)" strokeWidth="1.5">
            <rect x="340" y="62" width="186" height="400" rx="34" />
          </g>
          <rect x="405" y="78" width="56" height="8" rx="4" fill="var(--ik)" />
          <circle
            cx="433"
            cy="160"
            r="36"
            fill="none"
            stroke="var(--ik)"
            strokeWidth="10"
          />
          <path
            d="M433 124a36 36 0 1 1-34 48"
            fill="none"
            stroke="#06B6D4"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <g fill="var(--ik)">
            <rect x="388" y="220" width="90" height="9" rx="4.5" />
            <rect x="403" y="238" width="60" height="7" rx="3.5" />
            <rect x="364" y="270" width="138" height="50" rx="14" />
            <rect x="364" y="332" width="138" height="50" rx="14" />
          </g>
          <rect
            x="128"
            y="24"
            width="206"
            height="430"
            rx="38"
            fill="var(--ip)"
            stroke="var(--il)"
            strokeWidth="1.5"
          />
          <rect x="201" y="40" width="60" height="9" rx="4.5" fill="var(--ik)" />
          <rect
            x="150"
            y="72"
            width="162"
            height="102"
            rx="18"
            fill={`url(#${gradId})`}
          />
          <circle cx="282" cy="98" r="10" fill="#fff" opacity=".9" />
          <circle cx="270" cy="98" r="10" fill="#fff" opacity=".45" />
          <g fill="#fff">
            <rect x="166" y="93" width="44" height="9" rx="4.5" />
            <rect x="166" y="146" width="80" height="8" rx="4" opacity=".7" />
          </g>
          <g fill="#3B82F6">
            <circle cx="176" cy="206" r="16" />
            <circle cx="231" cy="206" r="16" opacity=".25" />
            <circle cx="286" cy="206" r="16" opacity=".25" />
          </g>
          <path
            d="M170 212l12-12m-9 0h9v9"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
          />
          <g fill="var(--ik)">
            <circle cx="166" cy="258" r="14" />
            <circle cx="166" cy="302" r="14" />
            <circle cx="166" cy="346" r="14" />
            <rect x="190" y="248" width="62" height="8" rx="4" />
            <rect x="190" y="262" width="40" height="6" rx="3" />
            <rect x="190" y="292" width="74" height="8" rx="4" />
            <rect x="190" y="306" width="46" height="6" rx="3" />
            <rect x="190" y="336" width="54" height="8" rx="4" />
            <rect x="190" y="350" width="36" height="6" rx="3" />
            <rect x="282" y="254" width="30" height="8" rx="4" />
            <rect x="282" y="342" width="30" height="8" rx="4" />
          </g>
          <rect x="276" y="298" width="36" height="8" rx="4" fill="#06B6D4" />
        </svg>
      );

    case 3:
      return (
        <svg viewBox="0 0 640 400" className="project-illustration-svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gradId}>
              <stop stopColor="#06B6D4" />
              <stop offset="1" stopColor="#C93C4B" />
            </linearGradient>
            <clipPath id={clipId}>
              <rect x="206" y="68" width="404" height="300" rx="16" />
            </clipPath>
          </defs>
          <rect
            x="24"
            y="30"
            width="592"
            height="346"
            rx="24"
            fill="var(--ip)"
            stroke="var(--il)"
            strokeWidth="1.5"
          />
          <g fill="var(--ik)">
            <circle cx="48" cy="50" r="5" />
            <circle cx="64" cy="50" r="5" />
            <circle cx="80" cy="50" r="5" />
          </g>
          <g clipPath={`url(#${clipId})`}>
            <path d="M206 68h404v300H206z" fill="var(--im)" />
            <g fill="none" stroke="var(--ik)" strokeWidth="7">
              <path d="M200 130 630 96M200 214l430-22M200 306l430 26M262 60l22 320M372 60l-10 320M470 60l26 320M566 60l-14 320" />
            </g>
            <path
              d="M200 330q90-60 150-20t140-40 130 10"
              fill="none"
              stroke="#06B6D4"
              strokeWidth="22"
              opacity=".16"
            />
            <path
              d="m270 124 101-8-4 90 114-7 10 118 62 5"
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g fill="var(--ip)" strokeWidth="5">
            <circle cx="270" cy="124" r="10" stroke="#06B6D4" />
            <circle cx="553" cy="322" r="10" stroke="#C93C4B" />
          </g>
          <circle cx="424" cy="202" r="26" fill="#3B82F6" opacity=".2" />
          <circle cx="424" cy="202" r="14" fill="#3B82F6" />
          <path
            d="m419 196 9 6-9 6"
            fill="none"
            stroke="#fff"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g fill="var(--im)">
            <rect x="42" y="68" width="148" height="66" rx="14" />
            <rect x="42" y="224" width="148" height="66" rx="14" />
            <rect x="42" y="302" width="148" height="66" rx="14" />
          </g>
          <rect
            x="42"
            y="146"
            width="148"
            height="66"
            rx="14"
            fill="#3B82F6"
            fillOpacity=".14"
            stroke="#3B82F6"
            strokeWidth="1.5"
          />
          <g fill="#06B6D4">
            <circle cx="64" cy="92" r="6" />
            <circle cx="64" cy="248" r="6" />
          </g>
          <circle cx="64" cy="170" r="6" fill="#3B82F6" />
          <circle cx="64" cy="326" r="6" fill="#C93C4B" />
          <g fill="var(--ik)">
            <rect x="80" y="88" width="80" height="8" rx="4" />
            <rect x="80" y="106" width="52" height="7" rx="3.5" />
            <rect x="80" y="166" width="92" height="8" rx="4" />
            <rect x="80" y="184" width="60" height="7" rx="3.5" />
            <rect x="80" y="244" width="70" height="8" rx="4" />
            <rect x="80" y="262" width="48" height="7" rx="3.5" />
            <rect x="80" y="322" width="84" height="8" rx="4" />
            <rect x="80" y="340" width="56" height="7" rx="3.5" />
          </g>
        </svg>
      );

    case 4:
      return (
        <svg viewBox="0 0 640 400" className="project-illustration-svg" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id={gradId}>
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#C93C4B" />
            </linearGradient>
          </defs>
          <rect
            x="90"
            y="28"
            width="400"
            height="430"
            rx="24"
            fill="var(--ip)"
            stroke="var(--il)"
            strokeWidth="1.5"
          />
          <rect x="126" y="64" width="190" height="18" rx="9" fill="var(--it)" />
          <g fill="var(--ik)">
            <rect x="126" y="108" width="328" height="10" rx="5" />
            <rect x="126" y="132" width="300" height="10" rx="5" />
            <rect x="126" y="156" width="110" height="10" rx="5" />
            <rect x="126" y="300" width="328" height="10" rx="5" />
            <rect x="126" y="324" width="280" height="10" rx="5" />
            <rect x="126" y="348" width="310" height="10" rx="5" />
          </g>
          <rect
            x="246"
            y="148"
            width="176"
            height="26"
            rx="8"
            fill={`url(#${gradId})`}
            opacity=".25"
          />
          <rect
            x="256"
            y="156"
            width="156"
            height="10"
            rx="5"
            fill={`url(#${gradId})`}
          />
          <path d="M429 146v30" stroke="var(--it)" strokeWidth="2.5" />
          <rect
            x="270"
            y="192"
            width="300"
            height="132"
            rx="20"
            fill="var(--ip)"
            stroke="#3B82F6"
            strokeWidth="1.5"
            style={{ filter: 'drop-shadow(0 16px 28px rgba(2,6,23,.35))' }}
          />
          <path
            d="M304 212q3 13 16 16-13 3-16 16-3-13-16-16 13-3 16-16z"
            fill={`url(#${gradId})`}
          />
          <g fill="var(--ik)">
            <rect x="332" y="214" width="206" height="9" rx="4.5" />
            <rect x="332" y="234" width="160" height="9" rx="4.5" />
          </g>
          <rect
            x="292"
            y="268"
            width="104"
            height="36"
            rx="18"
            fill={`url(#${gradId})`}
          />
          <rect
            x="406"
            y="268"
            width="104"
            height="36"
            rx="18"
            fill="none"
            stroke="var(--il)"
            strokeWidth="1.5"
          />
          <g fontSize="13" fontWeight="600" textAnchor="middle">
            <text x="344" y="290.5" fill="#fff">
              Accept
            </text>
            <text x="458" y="290.5" fill="var(--it)">
              Edit
            </text>
          </g>
        </svg>
      );
  }
}
