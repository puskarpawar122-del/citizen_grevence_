"""Focused tests for complaint visibility policy."""
from types import SimpleNamespace

from app.main import Complaint


class QuerySpy:
    def __init__(self):
        self.filters = []

    def filter(self, expression):
        self.filters.append(expression)
        return self

    def order_by(self, *args):
        return self

    def offset(self, value):
        return self

    def limit(self, value):
        return self

    def all(self):
        return []


class DBSpy:
    def __init__(self):
        self.query_spy = QuerySpy()

    def query(self, model):
        assert model is Complaint
        return self.query_spy


def test_operational_roles_can_review_all_complaints():
    # The role policy is exercised through the route's query construction.
    from app.main import list_complaints
    for role in ("admin", "analyst", "reviewer"):
        db = DBSpy()
        list_complaints(limit=10, offset=0, user=SimpleNamespace(role=role, id=7), db=db)
        assert db.query_spy.filters == []


def test_non_operational_role_is_scoped_to_own_complaints():
    from app.main import list_complaints
    db = DBSpy()
    list_complaints(limit=10, offset=0, user=SimpleNamespace(role="citizen", id=42), db=db)
    assert len(db.query_spy.filters) == 1
    # SQLAlchemy binary expression contains the owner column and user id.
    expression = db.query_spy.filters[0]
    assert expression.left.name == "created_by"
    assert expression.right.value == 42
