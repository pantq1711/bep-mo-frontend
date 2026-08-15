import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../../api/errors";
import { hideRestaurant, listAdminRestaurants, unhideRestaurant } from "../../api/admin";
import "./AdminPage.css";

const PAGE_SIZE = 20;

export default function AdminPage() {
  const [page, setPage] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [busyRestaurantId, setBusyRestaurantId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    listAdminRestaurants({ page, size: PAGE_SIZE })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Không tải được danh sách quán."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, reloadKey]);

  async function handleToggle(restaurant) {
    const isActive = restaurant.status === "ACTIVE";
    setBusyRestaurantId(restaurant.id);
    setActionError(null);

    try {
      if (isActive) {
        await hideRestaurant(restaurant.id);
      } else {
        await unhideRestaurant(restaurant.id);
      }

      setData((current) => {
        if (!current) return current;
        return {
          ...current,
          content: current.content.map((item) =>
            item.id === restaurant.id
              ? { ...item, status: isActive ? "HIDDEN" : "ACTIVE" }
              : item,
          ),
        };
      });
    } catch (err) {
      setActionError(getApiErrorMessage(err, "Không cập nhật được trạng thái quán."));
    } finally {
      setBusyRestaurantId(null);
    }
  }

  const restaurants = data?.content ?? [];

  return (
    <main className="admin-page">
      <header className="admin-page__header">
        <div>
          <p className="admin-page__eyebrow">ADMIN CONSOLE</p>
          <h1>Kiểm duyệt hồ sơ quán</h1>
          <p className="admin-page__description">
            Ẩn hoặc khôi phục hồ sơ khỏi khu vực công khai. Nghiệp vụ moderation vẫn được backend kiểm soát bằng RBAC.
          </p>
        </div>
        <button
          type="button"
          className="admin-page__refresh"
          onClick={() => setReloadKey((value) => value + 1)}
          disabled={loading}
        >
          {loading ? "Đang tải…" : "Tải lại"}
        </button>
      </header>

      {actionError && (
        <p className="admin-page__alert" role="alert">
          {actionError}
        </p>
      )}

      {loading && !data ? (
        <section className="admin-page__state" role="status">
          Đang tải danh sách quán…
        </section>
      ) : error ? (
        <section className="admin-page__state admin-page__state--error">
          <p>{error}</p>
          <button type="button" onClick={() => setReloadKey((value) => value + 1)}>
            Thử lại
          </button>
        </section>
      ) : restaurants.length === 0 ? (
        <section className="admin-page__state">Chưa có quán nào trong hệ thống.</section>
      ) : (
        <section className="admin-page__panel" aria-label="Danh sách quán cần quản trị">
          <div className="admin-page__summary">
            <span>{data.totalElements} quán</span>
            <span>Trang {data.page + 1}/{Math.max(data.totalPages, 1)}</span>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Quán</th>
                  <th>Nhóm</th>
                  <th>Trạng thái</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.map((restaurant) => {
                  const isActive = restaurant.status === "ACTIVE";
                  const isBusy = busyRestaurantId === restaurant.id;

                  return (
                    <tr key={restaurant.id}>
                      <td>
                        <strong>{restaurant.name}</strong>
                        <span className="admin-table__address">{restaurant.address}</span>
                      </td>
                      <td>{restaurant.category || "Chưa phân loại"}</td>
                      <td>
                        <span className={`admin-status admin-status--${isActive ? "active" : "hidden"}`}>
                          {isActive ? "Đang công khai" : "Đã ẩn"}
                        </span>
                      </td>
                      <td>
                        <div className="admin-table__actions">
                          {isActive ? (
                            <Link to={`/restaurants/${restaurant.id}`} className="admin-table__view">
                              Xem hồ sơ
                            </Link>
                          ) : (
                            <span className="admin-table__view admin-table__view--disabled">Không public</span>
                          )}
                          <button
                            type="button"
                            className={`admin-table__toggle ${isActive ? "admin-table__toggle--hide" : "admin-table__toggle--restore"}`}
                            onClick={() => handleToggle(restaurant)}
                            disabled={isBusy}
                          >
                            {isBusy ? "Đang xử lý…" : isActive ? "Ẩn quán" : "Hiện lại"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 && (
            <nav className="admin-pagination" aria-label="Phân trang danh sách quán">
              <button type="button" disabled={data.page <= 0 || loading} onClick={() => setPage((p) => p - 1)}>
                Trang trước
              </button>
              <button type="button" disabled={data.last || loading} onClick={() => setPage((p) => p + 1)}>
                Trang sau
              </button>
            </nav>
          )}
        </section>
      )}
    </main>
  );
}
