from django.core.paginator import Paginator
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404, render

from .models import Book, Category


def _book_qs():
    return Book.objects.select_related("category", "publisher").prefetch_related("author")


def _categories_with_counts():
    return (
        Category.objects.annotate(book_count=Count("book"))
        .filter(book_count__gt=0)
        .order_by("-book_count", "name")
    )


def home(request):
    # Featured first, then books that have a cover image.
    featured_books = _book_qs().order_by("-featured_book", "-thumbnail", "-created_at")[:8]

    return render(
        request,
        "home/home.html",
        {
            "featured_book": featured_books,
            "shelf_categories": _categories_with_counts()[:24],
        },
    )


def books(request):
    query = request.GET.get("q", "").strip()
    category_slug = request.GET.get("category", "").strip()

    books = _book_qs().order_by("title")
    active_category = None

    if query:
        books = books.filter(
            Q(title__icontains=query)
            | Q(author__name__icontains=query)
            | Q(isbn__icontains=query)
            | Q(category__name__icontains=query)
        ).distinct()

    if category_slug:
        active_category = get_object_or_404(Category, slug=category_slug)
        books = books.filter(category=active_category)

    paginator = Paginator(books, 12)
    page_obj = paginator.get_page(request.GET.get("page"))

    context = {
        "page_obj": page_obj,
        "query": query,
        "active_category": active_category,
        "top_categories": _categories_with_counts()[:10],
    }
    return render(request, "book/book_list.html", context)


def book_detail(request, id):
    book = get_object_or_404(_book_qs(), id=id)
    related_books = (
        _book_qs().filter(category=book.category).exclude(id=book.id).order_by("-thumbnail", "?")[:4]
    )

    context = {
        "book": book,
        "related_books": related_books,
    }
    return render(request, "book/book_detail.html", context)


def publish_with_us(request):
    return render(request, "publication/publish_with_us.html")


def category(request):
    categories = list(_categories_with_counts())
    return render(
        request,
        "category/category.html",
        {
            "popular_categories": categories[:5],
            "categories": sorted(categories, key=lambda c: c.name.strip().lower()),
            "category_total": len(categories),
        },
    )
