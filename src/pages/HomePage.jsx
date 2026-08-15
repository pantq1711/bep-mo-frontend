import { useEffect, useMemo, useState } from "react";
import { listRestaurantCategories, listRestaurants } from "../api/restaurants";
import RestaurantCard from "../components/RestaurantCard";
import "./HomePage.css";

const PAGE_SIZE = 8;

function normalizeCategories(values) {
  const seen = new Set();
  return (values ?? []).filter((value) => {
    const normalized = value?.trim();
    if (!normalized) return false;
    const key = normalized.toLocaleLowerCase("vi");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [pagination, setPagination] = useState({
    page: 0,
    totalPages: 0,
    totalElements: 0,
    last: true,
  });
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [categoryStatus, setCategoryStatus] = useState("loading");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listRestaurantCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(normalizeCategories(data));
        setCategoryStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setCategories([]);
        setCategoryStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(0);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");

    listRestaurants({ page, size: PAGE_SIZE, query, category })
      .then((data) => {
        if (cancelled) return;
        const content = data.content ?? data.items ?? [];
        setRestaurants(content);
        setPagination({
          page: data.page ?? page,
          totalPages: data.totalPages ?? (content.length ? 1 : 0),
          totalElements: data.totalElements ?? content.length,
          last: data.last ?? true,
        });
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [page, query, category, retryKey]);

  const hasFilters = Boolean(query || category);
  const resultLabel = useMemo(() => {
    if (status !== "ready") return "";
    if (pagination.totalElements === 0) return hasFilters ? "Không tìm thấy quán phù hợp" : "Chưa có quán nào";
    return `${pagination.totalElements} quán phù hợp`;
  }, [hasFilters, pagination.totalElements, status]);

  function chooseCategory(value) {
    setCategory(value);
    setPage(0);
  }

  function clearFilters() {
    setSearchInput("");
    setQuery("");
    setCategory("");
    setPage(0);
  }

  return (
    <div className="home">
      <section className="home__hero">
        <span className="home__eyebrow">Hồ sơ minh bạch cho quán ăn</span>
        <h1 className="home__title">
          Không chấm điểm vệ sinh.
          <br />
          Chỉ cho xem quán đã công khai gì.
        </h1>
        <p className="home__sub">
          Bếp Mở không phải app đặt món hay chấm sao. Mỗi quán tự đăng nguồn nguyên liệu, video khu vực
          vận hành và bằng chứng gần đây — bạn tự đọc, tự đánh giá.
        </p>
      </section>

      <section className="home__discover" aria-label="Tìm kiếm quán ăn">
        <div className="home__search-wrap">
          <span className="home__search-icon" aria-hidden="true">⌕</span>
          <input
            className="home__search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo tên quán, địa chỉ hoặc loại hình…"
            aria-label="Tìm quán"
          />
          {searchInput && (
            <button type="button" className="home__search-clear" onClick={() => setSearchInput("")}>
              Xoá
            </button>
          )}
        </div>

        <div className="home__filters">
          <button
            type="button"
            className={`home__filter ${category === "" ? "home__filter--active" : ""}`}
            onClick={() => chooseCategory("")}
          >
            Tất cả
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`home__filter ${category === item ? "home__filter--active" : ""}`}
              onClick={() => chooseCategory(item)}
            >
              {item}
            </button>
          ))}
          {categoryStatus === "error" && (
            <span className="home__filter-note">Không tải được danh mục loại quán.</span>
          )}
        </div>

        <div className="home__result-bar">
          <span>{resultLabel}</span>
          {hasFilters && (
            <button type="button" className="home__reset" onClick={clearFilters}>
              Bỏ bộ lọc
            </button>
          )}
        </div>
      </section>

      <section className="home__list">
        {status === "loading" && <p className="home__status">Đang tải danh sách quán…</p>}
        {status === "error" && (
          <div className="home__status home__status--error" role="alert">
            <p>Không tải được danh sách quán. Vui lòng thử lại.</p>
            <button type="button" className="home__retry" onClick={() => setRetryKey((key) => key + 1)}>
              Thử lại
            </button>
          </div>
        )}
        {status === "ready" && restaurants.length === 0 && (
          <div className="home__empty-state">
            <p>{hasFilters ? "Không có quán nào khớp với tìm kiếm hiện tại." : "Chưa có quán nào đăng ký hồ sơ."}</p>
            {hasFilters && (
              <button type="button" onClick={clearFilters}>
                Xem tất cả quán
              </button>
            )}
          </div>
        )}
        {status === "ready" && restaurants.length > 0 && (
          <>
            <div className="home__grid">
              {restaurants.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <nav className="home__pagination" aria-label="Phân trang danh sách quán">
                <button
                  type="button"
                  disabled={pagination.page <= 0}
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                >
                  ← Trang trước
                </button>
                <span>
                  Trang {pagination.page + 1} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.last || pagination.page + 1 >= pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Trang sau →
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
