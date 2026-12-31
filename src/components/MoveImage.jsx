// Petites images des gestes, faites avec « npm run vignettes ».
const files = import.meta.glob('../assets/gestes/*.webp', { eager: true, query: '?url', import: 'default' })

const MoveImage = ({ id }) => <img src={files[`../assets/gestes/${id}.webp`]} alt="" width="320" height="256" loading="lazy" decoding="async" className="block h-auto w-full" />

export default MoveImage
