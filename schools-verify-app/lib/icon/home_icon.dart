import 'package:flutter/material.dart';

class HomeIcon extends StatelessWidget {
    final double size;
    final Color color;
    final IconData icon;
    final String label;

    const HomeIcon({
        super.key,
        this.size = 24.0,
        this.color = Colors.black,
        this.icon = Icons.message,
        this.label = 'Search',
    });

    @override
    Widget build(BuildContext context) {
        return Column(
            mainAxisSize: MainAxisSize.min,
            children: [
                Icon(
                    icon,
                    size: size,
                    color: color,
                ),
                const SizedBox(height: 4.0),
                Center(
                    child: Text(
                        label,
                        style: TextStyle(fontSize: 12, color: color),
                        textAlign: TextAlign.center,
                        overflow: TextOverflow.ellipsis,
                        maxLines: 1,
                        softWrap: false, 
                    ),
                ),
            ],
        );
    }

}
