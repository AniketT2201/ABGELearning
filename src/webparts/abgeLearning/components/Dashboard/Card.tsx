import * as React from 'react';

// One clickable number card on the left side (e.g. "3 Pending").
interface ICardProps {
  count: number;
  label: string;
  colour: 'a' | 'b'; // only used for the colour in Dashboard.scss
  isActive: boolean; // true = this is the card whose section is open
  onClick: () => void;
}

const Card = (props: ICardProps): React.ReactElement => (
  <div
    className={`abg-card abg-card--${props.colour} ${props.isActive ? 'abg-card--active' : ''}`}
    onClick={props.onClick}
  >
    <div className="abg-card__count">{props.count}</div>
    <h6>{props.label}</h6>
  </div>
);

export default Card;
