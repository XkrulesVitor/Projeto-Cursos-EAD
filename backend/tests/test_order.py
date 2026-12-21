"""Suite completa de testes unitários com mocks para o motor de pedidos Order."""

from unittest.mock import MagicMock, call
import pytest

from order_engine import (
    InvalidOrderError,
    InventoryService,
    InventoryShortageError,
    Order,
    PaymentFailedError,
    PaymentGateway,
)


@pytest.fixture
def inventory_mock() -> MagicMock:
    """Fornece um mock estrito de InventoryService."""
    return MagicMock(spec=InventoryService)


@pytest.fixture
def payment_mock() -> MagicMock:
    """Fornece um mock estrito de PaymentGateway."""
    return MagicMock(spec=PaymentGateway)


# --- 1. Gestão do Carrinho e Validações ---
def test_add_and_remove_items_calculates_raw_total(inventory_mock, payment_mock):
    order = Order(inventory_mock, payment_mock, "aluno@cursos-ead.dev")
    order.add_item("vibe-coding", 49.99, 1)
    order.add_item("vibe-coding", 49.99, 2)
    order.add_item("python", 120.0, 1)

    assert order.items["vibe-coding"]["qty"] == 3
    assert order.total_price == pytest.approx(269.97)

    order.remove_item("python")
    assert "python" not in order.items
    assert order.total_price == pytest.approx(149.97)

    # Remover item inexistente não deve lançar erro
    order.remove_item("trilha-inexistente")
    assert len(order.items) == 1


def test_add_item_rejects_negative_price_and_non_positive_quantity(inventory_mock, payment_mock):
    order = Order(inventory_mock, payment_mock, "aluno@cursos-ead.dev")

    with pytest.raises(ValueError, match="Price cannot be negative"):
        order.add_item("python", -10.0, 1)

    with pytest.raises(ValueError, match="Quantity must be greater than zero"):
        order.add_item("python", 90.0, 0)

    with pytest.raises(ValueError, match="Quantity must be greater than zero"):
        order.add_item("python", 90.0, -2)

    # Preço zero (trilha promocional gratuita) é permitido
    order.add_item("workshop-gratuito", 0.0, 1)
    assert order.total_price == 0.0


# --- 2. Regras de Desconto ---
def test_regular_customer_discount_boundary_at_100(inventory_mock, payment_mock):
    order_exact = Order(inventory_mock, payment_mock, "regular@cursos-ead.dev", is_vip=False)
    order_exact.add_item("dev-toolkit", 100.0, 1)
    assert order_exact.apply_discount() == 100.0

    order_above = Order(inventory_mock, payment_mock, "regular@cursos-ead.dev", is_vip=False)
    order_above.add_item("backend-nodejs", 100.01, 1)
    assert order_above.apply_discount() == 90.01

    order_high = Order(inventory_mock, payment_mock, "regular@cursos-ead.dev", is_vip=False)
    order_high.add_item("full-stack", 249.99, 1)
    assert order_high.apply_discount() == 224.99


def test_vip_customer_always_gets_flat_20_percent_off(inventory_mock, payment_mock):
    small_vip = Order(inventory_mock, payment_mock, "vip@cursos-ead.dev", is_vip=True)
    small_vip.add_item("github", 50.0, 1)
    assert small_vip.apply_discount() == 40.0

    large_vip = Order(inventory_mock, payment_mock, "vip@cursos-ead.dev", is_vip=True)
    large_vip.add_item("full-stack", 250.0, 1)
    assert large_vip.apply_discount() == 200.0


# --- 3. Fluxos de Checkout Feliz ---
def test_checkout_success_for_regular_order_above_100(inventory_mock, payment_mock):
    inventory_mock.get_stock.return_value = 10
    payment_mock.charge.return_value = True

    order = Order(inventory_mock, payment_mock, "dev@cursos-ead.dev", is_vip=False)
    order.add_item("react-react-native", 120.0, 1)
    order.add_item("dev-toolkit", 49.99, 1)

    result = order.checkout()

    assert result == {"status": "success", "charged_amount": 152.99}
    assert order.is_paid is True
    assert order.status == "COMPLETED"

    inventory_mock.get_stock.assert_has_calls(
        [call("react-react-native"), call("dev-toolkit")]
    )
    payment_mock.charge.assert_called_once_with(152.99, "USD")
    inventory_mock.decrement_stock.assert_has_calls(
        [call("react-react-native", 1), call("dev-toolkit", 1)]
    )


def test_checkout_success_for_vip_order(inventory_mock, payment_mock):
    inventory_mock.get_stock.return_value = 5
    payment_mock.charge.return_value = True

    order = Order(inventory_mock, payment_mock, "vip@cursos-ead.dev", is_vip=True)
    order.add_item("ia-generativa", 200.0, 1)

    result = order.checkout()

    assert result == {"status": "success", "charged_amount": 160.0}
    assert order.is_paid is True
    assert order.status == "COMPLETED"
    payment_mock.charge.assert_called_once_with(160.0, "USD")
    inventory_mock.decrement_stock.assert_called_once_with("ia-generativa", 1)


# --- 4. Cenários de Erro e Garantias Atômicas ---
def test_checkout_empty_cart_raises_invalid_order_without_touching_services(
    inventory_mock, payment_mock
):
    order = Order(inventory_mock, payment_mock, "vazio@cursos-ead.dev")

    with pytest.raises(InvalidOrderError, match="Cannot checkout an empty cart"):
        order.checkout()

    inventory_mock.get_stock.assert_not_called()
    payment_mock.charge.assert_not_called()
    inventory_mock.decrement_stock.assert_not_called()
    assert order.is_paid is False
    assert order.status == "DRAFT"


def test_checkout_shortage_aborts_before_payment_and_stock_decrement(
    inventory_mock, payment_mock
):
    # Primeiro item tem estoque, segundo está esgotado
    inventory_mock.get_stock.side_effect = lambda pid: 5 if pid == "python" else 1

    order = Order(inventory_mock, payment_mock, "aluno@cursos-ead.dev")
    order.add_item("python", 120.0, 1)
    order.add_item("cloud-computing", 180.0, 2)

    with pytest.raises(InventoryShortageError, match="Not enough stock for cloud-computing"):
        order.checkout()

    payment_mock.charge.assert_not_called()
    inventory_mock.decrement_stock.assert_not_called()
    assert order.is_paid is False
    assert order.status == "DRAFT"


def test_checkout_payment_declined_never_decrements_stock(inventory_mock, payment_mock):
    inventory_mock.get_stock.return_value = 8
    payment_mock.charge.return_value = False

    order = Order(inventory_mock, payment_mock, "aluno@cursos-ead.dev")
    order.add_item("linguagem-go", 150.0, 1)

    with pytest.raises(PaymentFailedError, match="Transaction declined by gateway"):
        order.checkout()

    payment_mock.charge.assert_called_once_with(135.0, "USD")
    inventory_mock.decrement_stock.assert_not_called()
    assert order.is_paid is False
    assert order.status == "DRAFT"


def test_checkout_gateway_network_exception_wraps_error_and_preserves_stock(
    inventory_mock, payment_mock
):
    inventory_mock.get_stock.return_value = 8
    payment_mock.charge.side_effect = ConnectionError("Gateway timeout")

    order = Order(inventory_mock, payment_mock, "aluno@cursos-ead.dev")
    order.add_item("ciberseguranca", 140.0, 1)

    with pytest.raises(PaymentFailedError, match="Payment gateway error: Gateway timeout"):
        order.checkout()

    inventory_mock.decrement_stock.assert_not_called()
    assert order.is_paid is False
    assert order.status == "DRAFT"


def test_base_service_interfaces_require_concrete_implementation():
    inv = InventoryService()
    gw = PaymentGateway()

    with pytest.raises(NotImplementedError):
        inv.get_stock("python")
    with pytest.raises(NotImplementedError):
        inv.decrement_stock("python", 1)
    with pytest.raises(NotImplementedError):
        gw.charge(100.0, "USD")
