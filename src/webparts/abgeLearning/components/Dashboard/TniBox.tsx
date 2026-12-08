import * as React from 'react';

// One picture box used by the 4 "grid" sections (TNI current year, TNI next year, Historical, GVC).
// "index" is the position in the grid - every row of 3 boxes gets its own colour (see Dashboard.scss).
interface ITniBoxProps {
  image: string;
  name: string;
  level: string;
  index: number;
}

const TniBox = (props: ITniBoxProps): React.ReactElement => {
  const colourRow = Math.floor((props.index % 9) / 3); // 0, 1 or 2 -> top, middle, bottom colour

  return (
    <div className={`abg-tni-box abg-tni-box--row${colourRow}`}>
      <div className="abg-tni-box__image">
        <img src={props.image} alt="" />
      </div>
      <div className="abg-tni-box__title">
        <h5>{props.name}</h5>
        <h5>Level : {props.level}</h5>
      </div>
    </div>
  );
};

export default TniBox;
