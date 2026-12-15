from django.conf import settings
from django.contrib.auth import authenticate
from django.http import HttpResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from django.db import transaction
from .models import User, Price, Farmer, Point, Listing, Offer, ServiceRequest, Bid

SELL = {'Company', 'Local buyers', 'Foreign buyers'}
TRANSPORT = {'Company pick-up', 'Self delivery'}
LISTING_STATUS = {'Pending', 'Approved', 'Collected', 'Rejected'}
REQUEST_STATUS = {'Pending', 'Accepted', 'Done'}


def need(user, *roles):
    if user.role not in roles:
        raise PermissionDenied('Your role cannot do this.')


def auth_payload(u):
    return {'token': str(RefreshToken.for_user(u).access_token), 'user': {'name': u.name, 'role': u.role}}


def num(v, label):
    try:
        n = int(v)
    except (TypeError, ValueError):
        raise ValidationError(f'{label} must be a number.')
    if n <= 0:
        raise ValidationError(f'{label} must be more than 0.')
    return n


def listing_d(l, bids=False):
    d = {'id': l.id, 'farmer': l.farmer.name, 'variety': l.variety, 'kg': l.kg, 'sell': l.sell,
         'transport': l.transport, 'point': l.point.name if l.point else '', 'status': l.status,
         'ask': l.ask_price, 'allowBids': l.allow_bids,
         'soldTo': l.sold_to.name if l.sold_to else '', 'soldPrice': l.sold_price}
    if bids:  # farmer's own listing: show bids; buyer contact only once accepted
        d['bids'] = [{'id': b.id, 'buyer': b.buyer.name, 'price': b.price, 'status': b.status,
                      'contact': b.buyer.phone if b.status == 'Accepted' else ''} for b in l.bids.all()]
    return d


def market(u):
    return 'Local buyers' if u.buyer_type == 'local' else 'Foreign buyers'


def bid_d(b):
    l = b.listing
    return {'id': b.id, 'listingId': l.id, 'variety': l.variety, 'kg': l.kg, 'farmer': l.farmer.name,
            'ask': l.ask_price, 'price': b.price, 'status': b.status,
            'contact': l.farmer.phone if b.status == 'Accepted' else ''}


def offer_d(o, me):
    return {'id': o.id, 'title': o.title, 'price': o.price, 'by': o.provider.name,
            'source': 'Company' if o.provider.role == 'company' else 'Private', 'mine': o.provider_id == me.id}


def request_d(r):
    return {'id': r.id, 'offerId': r.offer_id, 'title': r.offer.title, 'farmer': r.farmer.name,
            'provider': r.offer.provider.name, 'status': r.status}


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    d = request.data
    role = d.get('role')
    if role not in ('farmer', 'provider', 'company', 'buyer'):
        raise ValidationError('Choose a role.')
    if role == 'buyer' and d.get('buyer_type') not in ('local', 'foreign'):
        raise ValidationError('Choose local or foreign buyer.')
    if role == 'company' and d.get('code') != settings.COMPANY_CODE:
        raise PermissionDenied('Wrong company code.')
    username = (d.get('username') or '').strip().lower()
    if not username or len(d.get('password') or '') < 6:
        raise ValidationError('Enter a username and a password of at least 6 characters.')
    if User.objects.filter(username=username).exists():
        raise ValidationError('That username is taken.')
    u = User.objects.create_user(username=username, password=d['password'],
                                 first_name=(d.get('name') or username).strip(), role=role,
                                 phone=d.get('phone', ''), buyer_type=d.get('buyer_type', '') if role == 'buyer' else '')
    return Response(auth_payload(u), status=201)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    u = authenticate(username=(request.data.get('username') or '').strip().lower(),
                     password=request.data.get('password') or '')
    if not u:
        raise ValidationError('Wrong username or password.')
    return Response(auth_payload(u))


@api_view(['GET'])
def state(request):
    u = request.user
    base = Listing.objects.select_related('farmer', 'point', 'sold_to')
    my_bids = []
    if u.role == 'farmer':
        listings = [listing_d(l, bids=True) for l in base.filter(farmer=u).prefetch_related('bids__buyer')]
        reqs = ServiceRequest.objects.filter(farmer=u)
    elif u.role == 'buyer':
        mine = {b.listing_id: b for b in Bid.objects.filter(buyer=u, status='Pending')}
        listings = []
        for l in base.filter(sell=market(u), status='Open'):
            d = listing_d(l)
            d['myBid'] = mine[l.id].price if l.id in mine else None
            listings.append(d)
        my_bids = [bid_d(b) for b in Bid.objects.filter(buyer=u).select_related('listing__farmer')]
        reqs = ServiceRequest.objects.none()
    else:
        listings = [listing_d(l) for l in (base.all() if u.role == 'company' else base.none())]
        reqs = ServiceRequest.objects.filter(offer__provider=u)
    return Response({
        'name': u.name, 'role': u.role, 'buyerType': u.buyer_type, 'verified': u.verified,
        'buyers': [{'id': b.id, 'name': b.name, 'phone': b.phone, 'type': b.buyer_type, 'verified': b.verified}
                   for b in User.objects.filter(role='buyer').order_by('-date_joined')] if u.role == 'company' else [],
        'prices': {p.variety: p.per_kg for p in Price.objects.all()},
        'points': [{'id': p.id, 'name': p.name, 'place': p.place} for p in Point.objects.all()],
        'farmers': [{'id': f.id, 'name': f.name, 'phone': f.phone, 'place': f.place}
                    for f in Farmer.objects.all()] if u.role == 'company' else [],
        'listings': listings, 'bids': my_bids,
        'offers': [offer_d(o, u) for o in Offer.objects.select_related('provider')],
        'requests': [request_d(r) for r in reqs.select_related('offer__provider', 'farmer')],
    })


@api_view(['PUT'])
def prices(request):
    need(request.user, 'company')
    for variety, v in request.data.items():
        Price.objects.update_or_create(variety=variety, defaults={'per_kg': num(v, variety + ' price')})
    return Response({'ok': True})


@api_view(['POST'])
def farmers(request):
    need(request.user, 'company')
    name = (request.data.get('name') or '').strip()
    if not name:
        raise ValidationError('Farmer name is required.')
    Farmer.objects.create(name=name, phone=request.data.get('phone', ''), place=request.data.get('place', ''))
    return Response({'ok': True}, status=201)


@api_view(['POST'])
def points(request):
    need(request.user, 'company')
    name = (request.data.get('name') or '').strip()
    if not name:
        raise ValidationError('Point name is required.')
    Point.objects.create(name=name, place=request.data.get('place', ''))
    return Response({'ok': True}, status=201)


@api_view(['POST'])
def listings(request):
    need(request.user, 'farmer')
    d = request.data
    if not Price.objects.filter(variety=d.get('variety')).exists():
        raise ValidationError('Unknown variety.')
    if d.get('sell') not in SELL or d.get('transport') not in TRANSPORT:
        raise ValidationError('Invalid sell or transport option.')
    point = Point.objects.filter(name=d.get('point')).first() if d.get('transport') == 'Self delivery' else None
    to_company = d['sell'] == 'Company'
    ask = None if to_company else num(d.get('ask_price'), 'Asking price')
    Listing.objects.create(farmer=request.user, variety=d['variety'], kg=num(d.get('kg'), 'Quantity'),
                           sell=d['sell'], transport=d['transport'], point=point,
                           status='Pending' if to_company else 'Open', ask_price=ask,
                           allow_bids=bool(d.get('allow_bids', True)))
    return Response({'ok': True}, status=201)


@api_view(['PATCH'])
def listing_status(request, pk):
    need(request.user, 'company')
    status = request.data.get('status')
    if status not in LISTING_STATUS:
        raise ValidationError('Invalid status.')
    n = Listing.objects.filter(pk=pk, sell='Company').update(status=status)
    return Response({'ok': bool(n)}, status=200 if n else 404)


@api_view(['POST'])
def offers(request):
    need(request.user, 'provider', 'company')
    title = (request.data.get('title') or '').strip()
    if not title:
        raise ValidationError('Service name is required.')
    Offer.objects.create(provider=request.user, title=title, price=num(request.data.get('price'), 'Price'))
    return Response({'ok': True}, status=201)


@api_view(['POST'])
def requests_create(request):
    need(request.user, 'farmer')
    offer = Offer.objects.filter(pk=request.data.get('offerId')).first()
    if not offer:
        raise ValidationError('That service no longer exists.')
    ServiceRequest.objects.create(offer=offer, farmer=request.user)
    return Response({'ok': True}, status=201)


@api_view(['PATCH'])
def request_status(request, pk):
    need(request.user, 'provider', 'company')
    status = request.data.get('status')
    if status not in REQUEST_STATUS:
        raise ValidationError('Invalid status.')
    n = ServiceRequest.objects.filter(pk=pk, offer__provider=request.user).update(status=status)
    return Response({'ok': bool(n)}, status=200 if n else 404)


def _page(name):
    from pathlib import Path
    return HttpResponse((Path(__file__).parent / 'static_pages' / name).read_text(encoding='utf-8'))


def dashboard(request):
    """Green company dashboard (single page; talks to /api with the company login)."""
    return _page('dashboard.html')


def buyer_page(request):
    """Web version of the buyer side (register, browse produce, buy or bid)."""
    return _page('buyer.html')


def close_sale(listing, bid):
    bid.status = 'Accepted'
    bid.save()
    listing.status, listing.sold_to, listing.sold_price = 'Sold', bid.buyer, bid.price
    listing.save()
    Bid.objects.filter(listing=listing, status='Pending').exclude(pk=bid.pk).update(status='Rejected')


@api_view(['POST'])
def bid_create(request, pk):
    """Buyer: either buy at the farmer's asking price ({buy: true}) or place a bid ({price})."""
    u = request.user
    need(u, 'buyer')
    if not u.verified:
        raise PermissionDenied('Your account is waiting for approval by the company. You can browse, but not buy or bid yet.')
    with transaction.atomic():
        l = Listing.objects.select_for_update().select_related('farmer').filter(pk=pk).first()
        if not l or l.status != 'Open' or l.sell != market(u):
            raise ValidationError('This produce is no longer available.')
        if request.data.get('buy'):
            close_sale(l, Bid.objects.create(listing=l, buyer=u, price=l.ask_price))
        else:
            if not l.allow_bids:
                raise ValidationError('This farmer only accepts the asking price.')
            price = num(request.data.get('price'), 'Bid')
            b = Bid.objects.filter(listing=l, buyer=u, status='Pending').first()
            if b:
                b.price = price
                b.save()
            else:
                Bid.objects.create(listing=l, buyer=u, price=price)
    return Response({'ok': True}, status=201)


@api_view(['PATCH'])
def bid_status(request, pk):
    """Farmer accepts/rejects a bid on their listing; buyer withdraws their own pending bid."""
    u = request.user
    status = request.data.get('status')
    with transaction.atomic():
        b = Bid.objects.select_for_update().select_related('listing__farmer', 'buyer').filter(pk=pk).first()
        if not b or b.status != 'Pending':
            raise ValidationError('This bid can no longer be changed.')
        l = b.listing
        if u.role == 'farmer' and l.farmer_id == u.id and status in ('Accepted', 'Rejected'):
            if status == 'Accepted':
                if l.status != 'Open':
                    raise ValidationError('This produce is already sold.')
                close_sale(l, b)
            else:
                b.status = 'Rejected'
                b.save()
        elif u.role == 'buyer' and b.buyer_id == u.id and status == 'Withdrawn':
            b.status = 'Withdrawn'
            b.save()
        else:
            raise PermissionDenied('You cannot do this.')
    return Response({'ok': True})


@api_view(['PATCH'])
def buyer_verify(request, pk):
    need(request.user, 'company')
    n = User.objects.filter(pk=pk, role='buyer').update(verified=bool(request.data.get('verified')))
    return Response({'ok': bool(n)}, status=200 if n else 404)
