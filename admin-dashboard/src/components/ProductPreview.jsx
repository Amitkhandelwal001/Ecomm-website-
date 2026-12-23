import { money } from '../lib/format';
import { stockState } from '../lib/selectors';
import Icon from './Icon';
import { Art, Button } from './ui';

// How the product would look as a card in a shop.
function ProductPreview({ product: p, categoryName }) {
  const stock = stockState(p);
  return (
    <article className="pc">
      <div className="pa"><Art art={p.art} label={p.name} /></div>
      <div className="flags">
        {p.salePrice && <span className="chip accent">−{Math.round((1 - p.salePrice / p.price) * 100)}%</span>}
        {stock === 'out' && <span className="chip">Sold out</span>}
        {stock === 'low' && <span className="chip">Only {p.stock} left</span>}
      </div>
      <div className="stack g4">
        <span className="t-cap muted">{categoryName}</span>
        <b className="pname">{p.name}</b>
        <span className="stars">
          {p.rating ? <><Icon name="star" size={14} /><b style={{ color: 'var(--text-primary)' }}>{p.rating.toFixed(1)}</b><span>({p.reviews})</span></> : 'New'}
        </span>
      </div>
      <div className="price"><b className="num">{money(p.salePrice ?? p.price)}</b>{p.salePrice && <s className="num">{money(p.price)}</s>}</div>
      <Button variant="outlined" size="sm" full disabled>{stock === 'out' ? 'Sold out' : 'Add to cart'}</Button>
    </article>
  );
}

export default ProductPreview;
