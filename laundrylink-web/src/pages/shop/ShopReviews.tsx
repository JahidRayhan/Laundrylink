import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { shopApi, reviewApi } from "../../api/resources";
import { Review } from "../../types";
import { Card, StatCard } from "../../components/Cards";

function Stars({ value }: { value?: number }) {
  if (!value) return <span className="text-xs text-ink-soft">Not rated</span>;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={14}
          className={i <= value ? "fill-marigold-400 text-marigold-400" : "text-line"}
        />
      ))}
    </div>
  );
}

export default function ShopReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const shopRes = await shopApi.getMyShop();
      const reviewsRes = await reviewApi.getForShop(shopRes.data.data._id);
      setReviews(reviewsRes.data.data);
      setLoading(false);
    })();
  }, []);

  const avgShopRating =
    reviews.filter((r) => r.shopRating).length > 0
      ? (
          reviews.reduce((sum, r) => sum + (r.shopRating || 0), 0) /
          reviews.filter((r) => r.shopRating).length
        ).toFixed(1)
      : "—";

  if (loading) return <div className="text-sm text-ink-soft">Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-ink">Reviews</h1>
        <p className="text-sm text-ink-soft mt-1">What customers are saying about your shop.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md">
        <StatCard label="Average rating" value={avgShopRating} />
        <StatCard label="Total reviews" value={reviews.length} />
      </div>

      <Card>
        {reviews.length === 0 ? (
          <div className="text-sm text-ink-soft text-center py-8">
            No reviews yet. They'll show up here once customers complete and rate an order.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="border-b border-line last:border-0 pb-4 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <Stars value={r.shopRating} />
                  <span className="text-xs text-ink-soft font-mono">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {r.comment && <p className="text-sm text-ink mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
