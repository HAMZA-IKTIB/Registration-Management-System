export function Champ({ label, ...props }) {
  return <label>{label}<input required {...props} /></label>;
}

export function Liste({ label, options, ...props }) {
  return (
    <label>{label}
      <select required {...props}>
        <option value="">Choisir</option>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
