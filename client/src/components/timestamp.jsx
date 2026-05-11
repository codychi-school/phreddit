export default function Timestamp({d}) {
    return getTimeStamp(d);
}

function getTimeStamp(d) {
  const now = new Date();
  const date = new Date(d); // ← Convert string/object to Date
  let diff = (now - date) / 1000;
  if(diff<60) return `${Math.floor(diff)} second${Math.floor(diff)==1?"":"s"} ago`;
  diff/=60;
  if(diff<60) return `${Math.floor(diff)} minute${Math.floor(diff)==1?"":"s"} ago`;
  diff/=60;
  if(diff<24) return `${Math.floor(diff)} hour${Math.floor(diff)==1?"":"s"} ago`;
  diff/=24;
  if(diff<30) return `${Math.floor(diff)} day${Math.floor(diff)==1?"":"s"} ago`;
  diff/=30;
  if(diff<12) return `${Math.floor(diff)} month${Math.floor(diff)==1?"":"s"} ago`;
  diff/=12;
  return `${Math.floor(diff)} year${Math.floor(diff)==1?"":"s"} ago`;
}

