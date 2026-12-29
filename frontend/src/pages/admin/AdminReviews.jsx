import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Trash2, CheckCircle, EyeOff } from 'lucide-react';
import api from '../../api/axios';
import RatingStars from '../../components/common/RatingStars';
import { addToast } from '../../store/toastSlice';

export default function AdminReviews() {
  const dispatch = useDispatch();
  const [reviews, setReviews] = useState([]);

  const load = () =>
    api
      .get('/reviews/admin/all')
      .then(({ data }) => setReviews(data.reviews || []))
      .catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id) => {
    await api.patch(`/reviews/${id}/toggle`);
    dispatch(addToast({ message: 'Review visibility updated' }));
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await api.delete(`/reviews/${id}`);
    dispatch(addToast({ message: 'Review deleted' }));
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-charcoal">Review Management</h1>
      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r._id} className="bg-white border border-neutral-200 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-semibold text-sm text-charcoal">{r.userName}</span>
                <RatingStars rating={r.rating} size={13} />
                <span className="text-xs text-wood font-medium">on {r.product?.name}</span>
              </div>
              {r.title && <p className="text-sm font-medium text-charcoal">{r.title}</p>}
              <p className="text-sm text-charcoal-muted">{r.comment}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => toggle(r._id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  r.isApproved ? 'bg-forest-soft text-forest' : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                {r.isApproved ? <CheckCircle size={14} /> : <EyeOff size={14} />}
                {r.isApproved ? 'Approved' : 'Hidden'}
              </button>
              <button onClick={() => remove(r._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
