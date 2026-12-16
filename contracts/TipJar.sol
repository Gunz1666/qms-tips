// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title QMS Tips — TipJar
/// @notice A simple on-chain tip jar for the QMS network (Payments category),
///         with Kaito-style InfoFi on top: Yap points, leaderboard stats and
///         mindshare computed from real tips (real money, not likes).
/// @dev Self-contained, no external dependencies.
///
///      Core: anyone can send a tip with an optional message; only the owner
///      can withdraw the collected balance.
///
///      Creator names (inspired by the naming-system trend among QMS Builder
///      Program Cohort 1 teams): anyone can claim a short, unique handle
///      (e.g. "kreator") that maps to their wallet. Supporters can then tip
///      by name instead of pasting a raw address, and every creator gets a
///      shareable public tip page in the frontend (?creator=kreator).
///      Tips still settle into the one jar balance; each tip records its
///      intended recipient so creator pages can filter their own tips.
///
///      Yap points (Kaito-style, but without Kaito's fatal flaw): every tip
///      earns Yap points for its recipient, 1 Yap per 0.1 QMS, counted
///      on-chain. Kaito Yaps were shut down on 15 Jan 2026 because X banned
///      apps that pay people to post (AI spam). QMS Tips never rewards
///      posting on X: Yap points come ONLY from tips of real QMS sent
///      inside this platform, so farming them costs real money and the
///      signal cannot be faked with likes or followers. See the README
///      section "Kaito-style InfoFi on QMS Tips".
contract TipJar {
    /// @notice The creator of the tip jar. Set once at deployment.
    address public owner;

    /// @notice 1 Yap is earned per 0.1 QMS tipped. Tips below 0.1 QMS
    ///         earn 0 Yap — dust tips are still accepted as tips, but they
    ///         carry no reputation weight, so spamming micro-tips buys
    ///         nothing on the leaderboard.
    uint256 public constant YAP_UNIT = 0.1 ether;

    /// @notice A single tip left by a supporter.
    struct Tip {
        address sender;
        address recipient;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    /// @notice Per-creator leaderboard stats, updated on every tip.
    struct CreatorStats {
        uint256 totalTipped;
        uint256 tipCount;
        uint256 yaps;
    }

    /// @notice All tips ever received, in order.
    Tip[] private tips;

    /// @notice Creator handle -> wallet address ("" means unregistered).
    mapping(string => address) public creatorOf;

    /// @notice Wallet address -> claimed handle ("" means none).
    mapping(address => string) public nameOf;

    /// @notice Wallet address -> leaderboard stats (total tipped, tip count, Yaps).
    mapping(address => CreatorStats) public creatorStats;

    /// @notice Total Yap points ever issued by this contract.
    uint256 public totalYaps;

    /// @notice Every wallet that has ever registered a creator handle,
    ///         in registration order (for leaderboard enumeration).
    address[] private creatorList;

    /// @notice True once a wallet has been added to creatorList.
    mapping(address => bool) private creatorListed;

    /// @notice Emitted whenever someone tips (including plain transfers).
    ///         `yaps` is the Yap points earned by the recipient for this tip.
    event Tipped(
        address indexed sender,
        address indexed recipient,
        uint256 amount,
        string message,
        uint256 timestamp,
        uint256 yaps
    );

    /// @notice Emitted whenever the owner withdraws the balance.
    event Withdrawn(
        address indexed owner,
        uint256 amount,
        uint256 timestamp
    );

    /// @notice Emitted whenever a creator claims (or changes) a handle.
    event CreatorRegistered(address indexed creator, string name);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "TipJar: caller is not the owner");
        _;
    }

    /// @notice Send a tip to the jar with an optional message.
    /// @param message A short message for the recipient (may be empty).
    function tip(string calldata message) external payable {
        require(msg.value > 0, "TipJar: tip must be greater than 0");
        _recordTip(msg.sender, owner, msg.value, message);
    }

    /// @notice Send a tip to a creator by handle, with an optional message.
    /// @param name The creator's registered handle (e.g. "kreator").
    /// @param message A short message for the creator (may be empty).
    function tipCreator(string calldata name, string calldata message)
        external
        payable
    {
        address recipient = creatorOf[name];
        require(recipient != address(0), "TipJar: unknown creator");
        require(msg.value > 0, "TipJar: tip must be greater than 0");
        _recordTip(msg.sender, recipient, msg.value, message);
    }

    /// @notice Claim a unique creator handle, or change your existing one.
    /// @dev Handles are 3-32 chars: lowercase letters, digits, "-" and "_",
    ///      starting with a letter. Your old handle (if any) is freed.
    /// @param name The handle to claim (e.g. "kreator").
    function registerCreator(string calldata name) external {
        require(_isValidName(name), "TipJar: invalid handle");
        require(creatorOf[name] == address(0), "TipJar: handle taken");
        bool firstRegistration = bytes(nameOf[msg.sender]).length == 0;
        string memory oldName = nameOf[msg.sender];
        if (bytes(oldName).length > 0) {
            delete creatorOf[oldName];
        }
        creatorOf[name] = msg.sender;
        nameOf[msg.sender] = name;
        if (firstRegistration && !creatorListed[msg.sender]) {
            creatorListed[msg.sender] = true;
            creatorList.push(msg.sender);
        }
        emit CreatorRegistered(msg.sender, name);
    }

    /// @notice Resolve a creator handle to its wallet address (zero if none).
    function resolveCreator(string calldata name)
        external
        view
        returns (address)
    {
        return creatorOf[name];
    }

    /// @notice Return every tip received so far.
    function getTips() external view returns (Tip[] memory) {
        return tips;
    }

    /// @notice Return only the tips intended for one recipient.
    function getTipsFor(address recipient)
        external
        view
        returns (Tip[] memory)
    {
        uint256 count;
        for (uint256 i = 0; i < tips.length; i++) {
            if (tips[i].recipient == recipient) count++;
        }
        Tip[] memory result = new Tip[](count);
        uint256 j;
        for (uint256 i = 0; i < tips.length; i++) {
            if (tips[i].recipient == recipient) {
                result[j] = tips[i];
                j++;
            }
        }
        return result;
    }

    /// @notice Return the number of tips received so far.
    function getTipCount() external view returns (uint256) {
        return tips.length;
    }

    /// @notice Return the leaderboard stats of one creator.
    function getCreatorStats(address creator)
        external
        view
        returns (CreatorStats memory)
    {
        return creatorStats[creator];
    }

    /// @notice Return how many wallets have ever registered a handle.
    function getCreatorCount() external view returns (uint256) {
        return creatorList.length;
    }

    /// @notice Return the wallet at one index of the creator list.
    function getCreatorAt(uint256 index) external view returns (address) {
        return creatorList[index];
    }

    /// @notice Return the whole creator list (wallets that registered).
    function getCreators() external view returns (address[] memory) {
        return creatorList;
    }

    /// @notice Withdraw the full collected balance. Only the owner.
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "TipJar: nothing to withdraw");
        (bool ok, ) = payable(owner).call{value: balance}("");
        require(ok, "TipJar: withdraw failed");
        emit Withdrawn(owner, balance, block.timestamp);
    }

    /// @notice Accept plain transfers as tips to the jar, empty message.
    receive() external payable {
        require(msg.value > 0, "TipJar: tip must be greater than 0");
        _recordTip(msg.sender, owner, msg.value, "");
    }

    /// @dev Store the tip, award Yap points to the recipient, emit the event.
    ///      yaps = amount / 0.1 QMS (integer division), so a tip below
    ///      0.1 QMS earns 0 Yap.
    function _recordTip(
        address sender,
        address recipient,
        uint256 amount,
        string memory message
    ) internal {
        uint256 yaps = amount / YAP_UNIT;
        tips.push(Tip(sender, recipient, amount, message, block.timestamp));
        CreatorStats storage stats = creatorStats[recipient];
        stats.totalTipped += amount;
        stats.tipCount += 1;
        stats.yaps += yaps;
        totalYaps += yaps;
        emit Tipped(sender, recipient, amount, message, block.timestamp, yaps);
    }

    /// @dev 3-32 chars, [a-z0-9-_], starting with a letter.
    function _isValidName(string calldata name)
        internal
        pure
        returns (bool)
    {
        bytes memory b = bytes(name);
        if (b.length < 3 || b.length > 32) return false;
        if (b[0] < "a" || b[0] > "z") return false;
        for (uint256 i = 1; i < b.length; i++) {
            bytes1 c = b[i];
            bool ok = (c >= "a" && c <= "z") ||
                (c >= "0" && c <= "9") ||
                c == "-" ||
                c == "_";
            if (!ok) return false;
        }
        return true;
    }
}
