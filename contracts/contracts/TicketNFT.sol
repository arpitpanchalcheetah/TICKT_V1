// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TicketNFT is ERC721, Ownable {
    uint256 private _nextTokenId;

    mapping(uint256 => bool) public invalidated;

    event TicketMinted(uint256 indexed tokenId, address indexed to, string ticketId);
    event TicketTransferred(uint256 indexed tokenId, address indexed from, address indexed to);
    event TicketInvalidated(uint256 indexed tokenId);
    event TicketResold(uint256 indexed tokenId, address from, address to);


    constructor(address backend) ERC721("Event Ticket", "ETKT") Ownable(backend) {}

    modifier onlyBackend() {
        require(owner() == msg.sender, "Only backend allowed");
        _;
    }

    function mintTicket(address to, string calldata ticketId)
        external
        onlyBackend
        returns (uint256)
    {
        uint256 tokenId = ++_nextTokenId;
        _safeMint(to, tokenId);

        emit TicketMinted(tokenId, to, ticketId);
        return tokenId;
    }

    function transferTicket(
    address from,
    address to,
    uint256 tokenId
) external onlyBackend {
    require(!invalidated[tokenId], "Ticket invalidated");
    _transfer(from, to, tokenId);
    emit TicketTransferred(tokenId, from, to);
}


    function invalidateTicket(uint256 tokenId) external onlyBackend {
        invalidated[tokenId] = true;
        emit TicketInvalidated(tokenId);
    }

    function isValid(uint256 tokenId) external view returns (bool) {
    return _ownerOf(tokenId) != address(0) && !invalidated[tokenId];
}
    function resaleTransfer(
    address from,
    address to,
    uint256 tokenId
) external onlyBackend {
    require(!invalidated[tokenId], "Ticket invalidated");
    _transfer(from, to, tokenId);
    emit TicketResold(tokenId, from, to);
}


}
