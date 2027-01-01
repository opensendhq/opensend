import { BOUNCE_AGAINS } from '@/constants/bounce-codes'
import type { BounceMeaning } from '@/types/interfaces/bounce-decoder'

export const BOUNCE_ACCEPTED: BounceMeaning = {
  title: 'The server took the email',
  means: 'A code that starts with a 2 is good news: the other server has accepted the email.',
  fix: 'If the email is not in the inbox, ask the recipient to look in the spam folder.',
}

export const BOUNCE_CLASSES: Record<string, BounceMeaning> = {
  '4': {
    title: 'The server refused it for now',
    means: 'A code that starts with a 4 is a no for the moment, and the same email may be accepted later.',
    fix: 'Give it some hours before you change anything.',
  },
  '5': {
    title: 'The server refused it for good',
    means: 'A code that starts with a 5 is a final no, and the same email is refused again.',
    fix: 'Read the sentence behind the code and change what it names before you send again.',
  },
}

export const BOUNCE_SUBJECTS: Record<string, BounceMeaning> = {
  '0': {
    title: 'The server gives no reason',
    means: 'The code says whether the refusal is final, and nothing else.',
    fix: 'Read the sentence behind the code. If it does not help, ask the recipient to have their administrator look for your email in the log.',
  },
  '1': {
    title: 'Something is wrong with an address',
    means: 'The server could not do anything with the address of the recipient or of the sender.',
    fix: 'Compare both addresses letter by letter, above all what stands after the @.',
  },
  '2': {
    title: 'Something is wrong with the mailbox',
    means: 'The address exists, but its mailbox does not take the email.',
    fix: 'Reach the person another way and tell them about it. They or their provider have to act.',
  },
  '3': {
    title: 'The other mail server has a problem',
    means: 'The server is there, but at the moment or by its settings it does not take the email.',
    fix: 'Give the other side some time. If it stays like this, tell the recipient.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '4': {
    title: 'The way to the other server is broken',
    means: 'The two mail servers could not reach each other, or the connection broke off.',
    fix: 'Look at the MX record of the domain. If that is right, the other side has to look at its server or its network.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '5': {
    title: 'The two servers did not understand each other',
    means: 'The program that sent the email used a command or a value the other server does not accept.',
    fix: 'Check the settings of the sending program or device. A person who only writes emails cannot repair this.',
  },
  '6': {
    title: 'The content could not be delivered',
    means: 'The server does not accept the format of the message or something in it.',
    fix: 'Send a short email without attachments. If that arrives, add the parts again one by one.',
  },
  '7': {
    title: 'A rule or a security check refused it',
    means: 'The server could have delivered the email and did not want to, because of who sent it, how it was sent or what is in it.',
    fix: 'Read the sentence behind the code. It names the rule in most cases: a block list, a missing SPF or DKIM record, a sign-in, or spam.',
  },
}

export const BOUNCE_DETAILS: Record<string, BounceMeaning> = {
  '1.1': {
    title: 'The address does not exist',
    means: 'The domain is right, but there is no mailbox with the name in front of the @.',
    fix: 'Look for a typo and ask the person for the right address. Take the old one off your list.',
    page: 'smtp-550-5-1-1',
  },
  '1.2': {
    title: 'The domain takes no mail',
    means: 'What stands after the @ does not exist or has no mail server.',
    fix: 'Look for a typo in the domain. If it is right, its owner has to set an MX record.',
    page: 'smtp-550-5-1-1',
  },
  '1.3': {
    title: 'The address is not written correctly',
    means: 'The address breaks the rules for email addresses, for example with a space or a comma in it.',
    fix: 'Type the address again by hand.',
    page: 'smtp-550-5-1-1',
  },
  '1.4': {
    title: 'The address fits more than one mailbox',
    means: 'The other system found several mailboxes for this address and did not choose one.',
    fix: 'Use the full address of the person. Their administrator has to remove the double entry.',
  },
  '1.6': {
    title: 'The mailbox has moved',
    means: 'The address was right once. It takes no mail any more, and the server does not say where the person is now.',
    fix: 'Ask the person for the new address and replace the old one.',
  },
  '1.7': {
    title: 'The sender address is not written correctly',
    means: 'The server cannot read the address the email was sent from.',
    fix: 'Correct the From address and the return address in the program that sends.',
  },
  '1.8': {
    title: 'The sender domain does not exist',
    means: 'The server looked up the domain of the sender and found none that could take a reply.',
    fix: 'Look for a typo in the sender address and check that the domain is active and has an MX record.',
  },
  '1.10': {
    title: 'The domain wants no email at all',
    means: 'The owner of the domain has published an empty MX record, which says that nobody reads mail there.',
    fix: 'Look for a typo in the domain or find another way to reach the person.',
    page: 'smtp-550-5-1-1',
  },
  '2.1': {
    title: 'The mailbox is switched off',
    means: 'The mailbox exists and takes no mail, for a while or for good.',
    fix: 'Ask the person for another address. Take this one off your list if it stays like this.',
    page: 'smtp-550-5-1-1',
  },
  '2.2': {
    title: 'The mailbox is full',
    means: 'There is no room left for your email until the person deletes something or buys more space.',
    fix: 'Tell the person another way, since they may not know it.',
    page: 'smtp-552-5-2-2',
    again: BOUNCE_AGAINS.ROOM,
  },
  '2.3': {
    title: 'The email is too large for this mailbox',
    means: 'The server takes emails of this size, but this one mailbox has a smaller limit.',
    fix: 'Share the file with a link.',
    page: 'smtp-552-5-3-4',
    again: BOUNCE_AGAINS.CHANGE,
  },
  '2.4': {
    title: 'The mailing list did not work',
    means: 'The address is a list, and the server could not find out who is on it.',
    fix: 'Tell the owner of the list, or write to the people directly.',
  },
  '3.1': {
    title: 'The other server is out of space',
    means: 'Not one mailbox but the whole mail system is full.',
    fix: 'There is nothing to change on your side. Tell the recipient if it lasts longer than a day.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '3.2': {
    title: 'The other server takes no mail right now',
    means: 'It is being shut down, repaired or has too much to do.',
    fix: 'Give it some hours. If it lasts longer than a day, tell the recipient another way.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '3.3': {
    title: 'The other server lacks a feature',
    means: 'The email asks for something the other server cannot do.',
    fix: 'Send it as a plain email without special options.',
  },
  '3.4': {
    title: 'The email is too large',
    means: 'The email is bigger than the other server allows.',
    fix: 'Put the file online and send the link.',
    page: 'smtp-552-5-3-4',
    again: BOUNCE_AGAINS.CHANGE,
  },
  '3.5': {
    title: 'The other server is set up wrongly',
    means: 'The server is there, but its settings do not let it take this email.',
    fix: 'Pass the message on to the administrator of the other side.',
  },
  '4.1': {
    title: 'The other server does not answer',
    means: 'Nobody took the call: the server is off, overloaded or behind a firewall.',
    fix: 'Check the domain for a typo. If it is right, the other side has to look at its server.',
    page: 'smtp-550-4-4-7',
    lasting: false,
    again: BOUNCE_AGAINS.SERVER,
  },
  '4.2': {
    title: 'The connection broke off',
    means: 'The servers were talking to each other when the line went dead or one of them took too long.',
    fix: 'If it happens with every large email, look at your network and your firewall.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '4.3': {
    title: 'A lookup failed',
    means: 'A directory the server needs, most often the DNS, gave no answer.',
    fix: 'If it stays like this, the name servers of the domain have to be checked.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '4.4': {
    title: 'No way to the domain',
    means: 'The DNS does not say which server takes mail for this domain.',
    fix: 'Look for a typo in the domain. If it is right, its owner has to add an MX record.',
  },
  '4.5': {
    title: 'The mail system is overloaded',
    means: 'There is more mail on the way than the system can handle just now.',
    fix: 'There is nothing to change on your side. Give it some hours.',
    again: BOUNCE_AGAINS.SERVER,
  },
  '4.6': {
    title: 'The email ran in a circle',
    means: 'Two systems or two forwarding rules keep sending the email to each other.',
    fix: 'Tell the recipient. Their administrator has to find the rule that sends it back.',
    page: 'smtp-554-5-4-14',
  },
  '4.7': {
    title: 'The time ran out',
    means: 'Your mail server kept trying, got no further, and has now given up.',
    fix: 'Check the MX record of the domain and tell the recipient another way.',
    page: 'smtp-550-4-4-7',
    lasting: false,
    again: BOUNCE_AGAINS.SERVER,
  },
  '5.1': {
    title: 'A command came at the wrong time',
    means: 'The sending program used a command the server does not know or did not expect yet. A sign-in that was left out is one reason.',
    fix: 'Check whether the program signs in and which port and encryption it uses.',
  },
  '5.2': {
    title: 'The server could not read a command',
    means: 'What the sending program said makes no sense to the other server, or is too long.',
    fix: 'Look for line breaks and special characters in the addresses, and update the program.',
  },
  '5.3': {
    title: 'Too many recipients at once',
    means: 'The email has more recipients than the server takes in one go.',
    fix: 'Send it to smaller groups.',
    again: BOUNCE_AGAINS.CHANGE,
  },
  '5.4': {
    title: 'A command had a wrong value',
    means: 'The sending program gave the server a value it does not accept, for example a name that is not a real host name.',
    fix: 'Check the host name and the addresses in the settings of the program or the device.',
  },
  '6.1': {
    title: 'This kind of content is not supported',
    means: 'The other system cannot handle the format of the message.',
    fix: 'Send the text without attachments, or as plain text.',
  },
  '6.3': {
    title: 'The content would have to be converted',
    means: 'A server on the way cannot pass the message on in the form it has.',
    fix: 'Send it as plain text or with the file behind a link.',
  },
  '6.7': {
    title: 'Letters such as ä are not allowed in the address',
    means: 'The other server takes addresses with plain English letters only.',
    fix: 'Ask the person for an address without special letters.',
  },
  '7.0': {
    title: 'A security rule refused it',
    means: 'The server had a reason of security and does not say which.',
    fix: 'Check SPF, DKIM and DMARC of your domain and whether your server has to sign in.',
  },
  '7.1': {
    title: 'The server does not accept this email',
    means: 'You are not allowed to send this email to this address. The code covers everything from spam and block lists to rules of the company.',
    fix: 'The sentence behind the code is what counts. If it names no reason, the administrator of the other side can look it up.',
  },
  '7.2': {
    title: 'You may not write to this list',
    means: 'The mailing list or group takes mail from certain people only.',
    fix: 'Ask its owner to allow your address, or join the list first.',
  },
  '7.7': {
    title: 'The message was changed on the way',
    means: 'A check of the message failed, because it was altered or damaged.',
    fix: 'If it happens each time, a filter or a footer on the way changes the message.',
    again: BOUNCE_AGAINS.LATER,
  },
  '7.8': {
    title: 'The sign-in was refused',
    means: 'The user name or the password was not accepted, so nothing was sent.',
    fix: 'Check both. Many providers want an app password or a sign-in through the browser.',
    page: 'smtp-535-5-7-8',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '7.9': {
    title: 'The sign-in is not safe enough',
    means: 'The server does not take this way of signing in.',
    fix: 'Choose another method in the program, such as OAuth or an app password.',
    page: 'smtp-535-5-7-8',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '7.10': {
    title: 'The server wants encryption',
    means: 'The program tried to sign in over an open connection.',
    fix: 'Turn on STARTTLS or TLS in its settings.',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '7.11': {
    title: 'The server wants encryption',
    means: 'This way of signing in works over an encrypted connection only.',
    fix: 'Turn on STARTTLS or TLS in the settings of the program.',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '7.13': {
    title: 'The account has been disabled',
    means: 'The password was right, but the account you signed in with is closed.',
    fix: 'Ask the administrator or the provider why, and have it opened again.',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '7.20': {
    title: 'No valid DKIM signature',
    means: 'The message carries no signature that passes the check.',
    fix: 'Turn on DKIM in the service you send with and publish its key in your DNS.',
  },
  '7.21': {
    title: 'No DKIM signature the server accepts',
    means: 'The message is signed, but not in a way this server trusts.',
    fix: 'Sign with the domain you write from. The signature of a sending service alone is often not enough.',
  },
  '7.22': {
    title: 'The signature is from another domain',
    means: 'The message is signed, but not by the domain in the From address.',
    fix: 'Set up DKIM for your own domain in the service you send with.',
  },
  '7.23': {
    title: 'SPF failed',
    means: 'The SPF record of the sender domain does not allow the server this email came from.',
    fix: 'Add the server or the service to the SPF record.',
    page: 'smtp-550-5-7-26',
  },
  '7.24': {
    title: 'The SPF record has an error',
    means: 'The server could not work out the SPF record of the sender domain.',
    fix: 'Look for a second SPF record, a typo or more than ten lookups.',
    page: 'smtp-550-5-7-26',
  },
  '7.25': {
    title: 'The sending address has no name',
    means: 'The IP address of the sending server has no reverse DNS, or one that does not lead back to it.',
    fix: 'Have the company that gave you the address set its PTR record.',
    page: 'smtp-550-5-7-25',
  },
  '7.26': {
    title: 'The sender could not be verified',
    means: 'More than one check of the sender failed, such as SPF and DKIM.',
    fix: 'Turn on DKIM and list every server you send from in your SPF record.',
    page: 'smtp-550-5-7-26',
  },
  '7.27': {
    title: 'The sender domain takes no mail',
    means: 'The domain in the sender address has an empty MX record, so nobody could reply.',
    fix: 'Send from a domain that can receive, or replace the empty MX record.',
  },
  '7.28': {
    title: 'Too many emails at once',
    means: 'The server saw a flood of messages and stops it.',
    fix: 'Send more slowly, and look for an account or a script that sends too much.',
    lasting: false,
    again: BOUNCE_AGAINS.LIMIT,
  },
  '7.30': {
    title: 'The email demands encryption all the way',
    means: 'The sender asked for a protected way to the recipient, and the next server cannot offer one.',
    fix: 'Send it without that demand, or use another way for the secret part.',
  },
}

export const BOUNCE_REPLIES: Record<string, BounceMeaning> = {
  '421': {
    title: 'The server closes the line for now',
    means: 'It is busy or has doubts about you, and wants you to come back later.',
    fix: 'Give it some hours. If you send a lot, send less at once.',
  },
  '432': {
    title: 'The password has to be renewed once',
    means: 'The server wants one sign-in of the simple kind before the chosen method works.',
    fix: 'Sign in once with the normal password, or ask the provider.',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '450': {
    title: 'The mailbox is not available right now',
    means: 'It is busy, or a rule blocks it for the moment.',
    fix: 'Give it some hours. If it stays like this, tell the person another way.',
  },
  '451': {
    title: 'The other server had a problem',
    means: 'It stopped in the middle of its work. Some servers say this to everybody they do not know yet.',
    fix: 'Give it some hours. If it stays like this, the other side has to look at its server.',
    page: 'smtp-451-4-7-1',
  },
  '452': {
    title: 'The other server is short of space',
    means: 'The mailbox or the server has no room, or there were too many recipients at once.',
    fix: 'Wait, or send to fewer people at once.',
  },
  '454': {
    title: 'Signing in does not work right now',
    means: 'The server could not check the sign-in or start the encryption.',
    fix: 'Try again in a few minutes.',
    page: 'smtp-535-5-7-8',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '455': {
    title: 'The server cannot do what was asked right now',
    means: 'The sending program asked for an option that is not available at the moment.',
    fix: 'If it stays like this, look for an update of the sending program.',
  },
  '500': {
    title: 'The server did not know the command',
    means: 'The sending program said something the server cannot read.',
    fix: 'Check the port, the encryption and the host name in the settings of the program.',
  },
  '501': {
    title: 'A value in a command is wrong',
    means: 'An address or a host name is not written correctly.',
    fix: 'Check the addresses and the host name in the sending program.',
  },
  '502': {
    title: 'The server does not offer this command',
    means: 'The sending program uses a command this server does not have.',
    fix: 'Check the settings of the program, or update it.',
  },
  '503': {
    title: 'The commands came in the wrong order',
    means: 'The program left something out, often the sign-in, or the recipient was refused just before.',
    fix: 'Look at the error above this one. If there is none, turn on the sign-in.',
  },
  '504': {
    title: 'The server does not support this option',
    means: 'The sending program asked for something the server does not offer, such as a way to sign in.',
    fix: 'Choose another method in the settings.',
  },
  '521': {
    title: 'This machine takes no mail',
    means: 'The server you reached is not meant to receive email.',
    fix: 'Check the domain for a typo, and its MX record.',
  },
  '530': {
    title: 'You have to sign in first',
    means: 'The server takes nothing from a program that has not signed in, or it wants encryption first.',
    fix: 'Turn on the sign-in for the outgoing server and choose port 587 with STARTTLS or port 465 with TLS.',
    page: 'smtp-530-5-7-57',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '534': {
    title: 'The server does not take this sign-in',
    means: 'The way the program signs in is not allowed for this account.',
    fix: 'Use an app password or OAuth.',
    page: 'smtp-535-5-7-8',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '535': {
    title: 'The sign-in was refused',
    means: 'The user name or the password was not accepted, so nothing was sent.',
    fix: 'Check both, and whether the provider wants an app password.',
    page: 'smtp-535-5-7-8',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '538': {
    title: 'The server wants encryption',
    means: 'This way of signing in works over an encrypted connection only.',
    fix: 'Turn on STARTTLS or TLS in the settings of the program.',
    again: BOUNCE_AGAINS.SIGN_IN,
  },
  '550': {
    title: 'The server refused the email',
    means: 'Either the mailbox does not exist, or a rule forbids the email. The sentence behind the code says which.',
    fix: 'Read the sentence. If it is about the address, look for a typo. If it is about you, look at your server and your DNS.',
  },
  '551': {
    title: 'The person is not at this server',
    means: 'The server does not know the mailbox and does not pass the email on.',
    fix: 'Ask the person for the right address.',
  },
  '552': {
    title: 'There is not enough space',
    means: 'The mailbox is full, or the email is larger than allowed.',
    fix: 'Send a small email without attachments. If it arrives, the size was the problem.',
    page: 'smtp-552-5-3-4',
  },
  '553': {
    title: 'The address is not accepted',
    means: 'The address is written wrongly, or you may not send with this sender address.',
    fix: 'Check both addresses, and send from the address you signed in with.',
  },
  '554': {
    title: 'The server refused the whole email',
    means: 'This is the general no of a mail server. The reason stands in the sentence behind it, often a block list, spam or a rule.',
    fix: 'Read the sentence, and look up your IP address at the block list it names.',
  },
  '555': {
    title: 'The server does not know an option',
    means: 'The sending program added something to an address that the server does not understand.',
    fix: 'Look for stray characters around the addresses, and update the program.',
  },
  '556': {
    title: 'The domain takes no mail',
    means: 'The owner of the domain has said in the DNS that it receives no email.',
    fix: 'Look for a typo in the domain.',
    page: 'smtp-550-5-1-1',
  },
}
